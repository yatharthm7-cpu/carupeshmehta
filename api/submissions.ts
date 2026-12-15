import type { IncomingMessage, ServerResponse } from 'http';
import { SECURITY_HEADERS, createRateLimiter } from '../lib/security.js';
import { getAdminSessionFromRequest } from '../lib/adminAuth.js';

type VercelRequest = IncomingMessage & {
  headers: Record<string, string | string[] | undefined>;
};

type VercelResponse = ServerResponse & {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => VercelResponse;
};

const checkReadRateLimit = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  maxRequests: 30,
});

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  if (Array.isArray(forwarded) && forwarded.length > 0) return forwarded[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  for (const [header, value] of Object.entries(SECURITY_HEADERS)) {
    res.setHeader(header, value);
  }
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = getAdminSessionFromRequest(req);
  if (!session.valid) {
    return res.status(401).json({ error: 'Unauthorized. Please sign in as admin.' });
  }

  const clientIp = getClientIp(req);
  const { allowed, retryAfterSeconds } = checkReadRateLimit(`admin-submissions:${clientIp}`);
  if (!allowed) {
    res.setHeader('Retry-After', String(retryAfterSeconds));
    return res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
  }

  const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL?.trim();
  const secret = process.env.GOOGLE_APPS_SCRIPT_SECRET?.trim() || '';
  if (!scriptUrl) {
    return res.status(503).json({
      error: 'GOOGLE_APPS_SCRIPT_URL is not configured in Vercel Environment Variables.',
    });
  }

  try {
    const response = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      redirect: 'follow',
      signal: AbortSignal.timeout(15_000),
      body: JSON.stringify({ secret, type: 'get_submissions' }),
    });

    const text = await response.text();
    const json = JSON.parse(text);
    if (!response.ok || json?.success === false) {
      return res.status(502).json({
        error:
          json?.error ||
          'Could not fetch submissions from Google Sheets. Make sure the latest Code.gs is deployed as a New Version.',
      });
    }

    return res.status(200).json({
      consultations: Array.isArray(json.consultations) ? json.consultations : [],
      articleship: Array.isArray(json.articleship) ? json.articleship : [],
    });
  } catch {
    return res.status(502).json({
      error:
        'Could not reach Google Sheets. Make sure the latest Code.gs is deployed as a New Version.',
    });
  }
}
