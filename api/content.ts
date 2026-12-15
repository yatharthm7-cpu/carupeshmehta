import type { IncomingMessage, ServerResponse } from 'http';
import { SECURITY_HEADERS, createRateLimiter, isAllowedOrigin } from '../lib/security.js';
import { getAdminSessionFromRequest } from '../lib/adminAuth.js';

type VercelRequest = IncomingMessage & {
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
};

type VercelResponse = ServerResponse & {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => VercelResponse;
};

const checkSaveRateLimit = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  maxRequests: 20,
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

  const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL?.trim();
  const secret = process.env.GOOGLE_APPS_SCRIPT_SECRET?.trim() || '';

  // Public GET: returns published website content overrides
  if (req.method === 'GET') {
    if (!scriptUrl) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ content: null, source: 'default' });
    }

    try {
      const response = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        signal: AbortSignal.timeout(10_000),
        body: JSON.stringify({ secret, type: 'get_content' }),
      });

      const text = await response.text();
      const json = JSON.parse(text);
      res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120');
      return res.status(200).json({
        content: json?.content || null,
        source: json?.content ? 'sheets' : 'default',
      });
    } catch {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ content: null, source: 'default' });
    }
  }

  // Protected POST: saves updated website content (requires valid HttpOnly admin session)
  if (req.method === 'POST') {
    res.setHeader('Cache-Control', 'no-store');
    const origin = typeof req.headers.origin === 'string' ? req.headers.origin : undefined;
    const host = typeof req.headers.host === 'string' ? req.headers.host : undefined;
    if (!isAllowedOrigin(origin, host)) {
      return res.status(403).json({ error: 'Forbidden origin' });
    }

    const session = getAdminSessionFromRequest(req);
    if (!session.valid) {
      return res.status(401).json({ error: 'Unauthorized. Please sign in as admin.' });
    }

    const clientIp = getClientIp(req);
    const { allowed, retryAfterSeconds } = checkSaveRateLimit(`admin-save:${clientIp}`);
    if (!allowed) {
      res.setHeader('Retry-After', String(retryAfterSeconds));
      return res.status(429).json({ error: 'Too many save requests. Please wait a moment.' });
    }

    let body: unknown = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ error: 'Invalid JSON payload' });
      }
    }

    const content = (body as { content?: unknown })?.content;
    if (!content || typeof content !== 'object' || Array.isArray(content)) {
      return res.status(400).json({ error: 'Invalid content payload' });
    }

    const serialized = JSON.stringify(content);
    if (serialized.length > 200_000) {
      return res.status(413).json({ error: 'Content payload is too large (max 200 KB).' });
    }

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
        body: JSON.stringify({
          secret,
          type: 'save_content',
          contentJson: serialized,
        }),
      });

      const text = await response.text();
      const json = JSON.parse(text);
      if (!response.ok || json?.success === false) {
        return res.status(502).json({
          error: json?.error || 'Google Apps Script could not save content. Make sure Code.gs is updated and redeployed.',
        });
      }

      return res.status(200).json({ success: true });
    } catch {
      return res.status(502).json({
        error: 'Could not reach Google Sheets storage. Ensure the updated Code.gs is deployed as a New Version.',
      });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
}
