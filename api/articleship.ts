import type { IncomingMessage, ServerResponse } from 'http';
import {
  articleshipSchema,
  sanitizeHeader,
  sanitizeText,
  sanitizeFilename,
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
  const { allowed, retryAfterSeconds } = checkRateLimit(`articleship:${clientIp}`);
  if (!allowed) {
    res.setHeader('Retry-After', String(retryAfterSeconds));
    return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  }

  // Shared across every server copy. If the counter is unreachable, the form stays
  // open (the per-copy limit above still applies) so real applicants can always apply.
  const shared = await checkSharedRateLimit([
    { key: `articleship-ip:${clientIp}`, max: 5, windowSeconds: 15 * 60 },
    { key: 'articleship-all', max: 100, windowSeconds: 60 * 60 },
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

  const parsed = articleshipSchema.safeParse(body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid application details',
      details: parsed.error.issues.map((i) => i.message),
    });
  }

  const data = parsed.data;
  if (data.website && data.website.trim().length > 0) {
    return res.status(200).json({ success: true });
  }

  const transporter = createMailTransporter();
  const FIRM_EMAIL = process.env.FIRM_EMAIL || 'admin@carupeshmehta.com';

  try {
    const safeName = sanitizeHeader(data.fullName);
    const safeEmail = sanitizeHeader(data.email);
    const safePhone = sanitizeHeader(data.phone);
    const safeAddress = sanitizeText(data.address);
    const safeJoining = sanitizeHeader(normalizeToDDMMYYYY(data.preferredJoiningDate));
    const safeFilename = sanitizeFilename(data.resumeFileName);
    const safeVision5to15 = sanitizeText(data.careerVision5to15 || '');
    const safeVision15to20 = sanitizeText(data.careerVision15to20 || '');
    const areas = data.areasOfInterest
      .map((area) => (area === 'Other' && data.otherInterest ? `Other: ${sanitizeHeader(data.otherInterest)}` : sanitizeHeader(area)))
      .join(', ');

    const sheetsResult = await forwardToGoogleScript('articleship', {
      fullName: safeName,
      phone: safePhone,
      email: safeEmail,
      address: safeAddress,
      areasOfInterest: areas,
      careerVision5to15: safeVision5to15,
      careerVision15to20: safeVision15to20,
      preferredJoiningDate: safeJoining,
      resumeFileName: safeFilename,
      resumeMimeType: data.resumeMimeType,
      resumeBase64: data.resumeBase64,
    });

    if (sheetsResult.configured && !sheetsResult.ok) {
      console.error('Google Sheets articleship forward failed:', sheetsResult.error);
      if (!transporter) {
        return res.status(502).json({
          success: false,
          delivered: false,
          error: 'We could not save your application right now. Please try again later or contact us directly.',
        });
      }
    }

    if (transporter) {
      await transporter.sendMail({
        from: `"Articleship Application" <${process.env.SMTP_USER}>`,
        to: FIRM_EMAIL,
        replyTo: safeEmail,
        subject: `New Articleship Application: ${safeName}`,
        text: [
          `Full Name: ${safeName}`,
          `Phone Number: ${safePhone}`,
          `Email: ${safeEmail}`,
          `Address: ${safeAddress}`,
          `Areas of Interest: ${areas}`,
          `Preferred Joining Date: ${safeJoining}`,
          '',
          `Where do you see yourself in the professional career after 5-15 years?`,
          safeVision5to15 || 'Not provided',
          '',
          `Where do you see yourself after 15-20 years?`,
          safeVision15to20 || 'Not provided',
        ].join('\n'),
        attachments: [
          {
            filename: safeFilename,
            content: Buffer.from(data.resumeBase64, 'base64'),
            contentType: data.resumeMimeType,
          },
        ],
      });
    }

    return res.status(200).json({
      success: true,
      delivered: Boolean(sheetsResult.ok || transporter),
    });
  } catch (error) {
    console.error('Vercel /api/articleship error:', error instanceof Error ? error.message : 'Unknown error');
    return res.status(500).json({ error: 'Unable to process application right now' });
  }
}
