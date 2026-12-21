import type { IncomingMessage, ServerResponse } from 'http';
import {
  scheduleSchema,
  sanitizeHeader,
  normalizeToDDMMYYYY,
  SECURITY_HEADERS,
  createRateLimiter,
  isAllowedOrigin,
  createMailTransporter,
  forwardToGoogleScript,
  checkSharedRateLimit,
} from '../lib/security.js';

type VercelRequest = IncomingMessage & {
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
};

type VercelResponse = ServerResponse & {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => VercelResponse;
};

const checkRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 5,
});

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  for (const [header, value] of Object.entries(SECURITY_HEADERS)) {
    res.setHeader(header, value);
  }
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : undefined;
  const host = typeof req.headers.host === 'string' ? req.headers.host : undefined;
  if (!isAllowedOrigin(origin, host)) {
    return res.status(403).json({ error: 'Forbidden origin' });
  }

  const clientIp = getClientIp(req);
  const { allowed, retryAfterSeconds } = checkRateLimit(`schedule:${clientIp}`);
  if (!allowed) {
    res.setHeader('Retry-After', String(retryAfterSeconds));
    return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  }

  // Shared across every server copy. If the counter is unreachable, the form stays
  // open (the per-copy limit above still applies) so real clients can always book.
  const shared = await checkSharedRateLimit([
    { key: `schedule-ip:${clientIp}`, max: 5, windowSeconds: 15 * 60 },
    { key: 'schedule-all', max: 200, windowSeconds: 60 * 60 },
  ]);
  if (shared.available && !shared.allowed) {
    res.setHeader('Retry-After', String(shared.retryAfterSeconds));
    return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  }

  let body: unknown = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON payload' });
    }
  }

  const parsed = scheduleSchema.safeParse(body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid input',
      details: parsed.error.issues.map((i) => i.message),
    });
  }

  const { name, email, phone, date, time, serviceType, website } = parsed.data;
  if (website && website.trim().length > 0) {
    return res.status(200).json({ success: true });
  }

  const transporter = createMailTransporter();
  const FIRM_EMAIL = process.env.FIRM_EMAIL || 'admin@carupeshmehta.com';

  try {
    const safeName = sanitizeHeader(name);
    const safeEmail = sanitizeHeader(email);
    const safePhone = sanitizeHeader(phone || 'Not provided');
    const safeDate = sanitizeHeader(normalizeToDDMMYYYY(date));
    const safeTime = sanitizeHeader(time);
    const safeService = sanitizeHeader(serviceType);

    const sheetsResult = await forwardToGoogleScript('consultation', {
      name: safeName,
      email: safeEmail,
      phone: safePhone,
      serviceType: safeService,
      date: safeDate,
      time: safeTime,
    });

    if (sheetsResult.configured && !sheetsResult.ok) {
      console.error('Google Sheets consultation forward failed:', sheetsResult.error);
      if (!transporter) {
        return res.status(502).json({
          success: false,
          delivered: false,
          error: 'We could not save your request right now. Please try again later or contact us directly.',
        });
      }
    }

    if (transporter) {
      await transporter.sendMail({
        from: `"Website Consultation Booking" <${process.env.SMTP_USER}>`,
        to: FIRM_EMAIL,
        replyTo: safeEmail,
        subject: `New Consultation Request: ${safeService}`,
        text: [
          `Name: ${safeName}`,
          `Email: ${safeEmail}`,
          `Phone: ${safePhone}`,
          `Service Interest: ${safeService}`,
          `Preferred Date: ${safeDate}`,
          `Preferred Time: ${safeTime}`,
        ].join('\n'),
      });
    }

    return res.status(200).json({
      success: true,
      delivered: Boolean(sheetsResult.ok || transporter),
    });
  } catch (error) {
    console.error('Vercel /api/schedule error:', error instanceof Error ? error.message : 'Unknown error');
    return res.status(500).json({ error: 'Unable to process request right now' });
  }
}
