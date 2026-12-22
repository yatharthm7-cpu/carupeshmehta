import type { IncomingMessage, ServerResponse } from 'http';
import { SECURITY_HEADERS, createRateLimiter, callGoogleScript } from '../lib/security.js';
import { getLiveAdminSession } from '../lib/adminAuth.js';

type ApiRequest = IncomingMessage & {
  headers: Record<string, string | string[] | undefined>;
};

type ApiResponse = ServerResponse & {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => ApiResponse;
};

const checkReadRateLimit = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  maxRequests: 30,
});

function getClientIp(req: ApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  if (Array.isArray(forwarded) && forwarded.length > 0) return forwarded[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  for (const [header, value] of Object.entries(SECURITY_HEADERS)) {
    res.setHeader(header, value);
  }
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = await getLiveAdminSession(req);
  if (!session.valid) {
    return res.status(401).json({ error: 'Unauthorized. Please sign in as admin.' });
  }

  const clientIp = getClientIp(req);
  const { allowed, retryAfterSeconds } = checkReadRateLimit(`admin-submissions:${clientIp}`);
  if (!allowed) {
    res.setHeader('Retry-After', String(retryAfterSeconds));
    return res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
  }

  const json = await callGoogleScript('get_submissions');
  if (!json) {
    return res.status(502).json({ error: 'Could not load submissions right now. Please try again later.' });
  }

  return res.status(200).json({
    consultations: Array.isArray(json.consultations) ? json.consultations : [],
    articleship: Array.isArray(json.articleship) ? json.articleship : [],
  });
}
