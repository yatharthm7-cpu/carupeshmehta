import type { IncomingMessage, ServerResponse } from 'http';
import { SECURITY_HEADERS, createRateLimiter, isAllowedOrigin, callGoogleScript } from '../lib/security.js';
import { getLiveAdminSession } from '../lib/adminAuth.js';
import { siteContentSchema, describeContentIssues } from '../lib/siteContentSchema.js';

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

  // Public GET: returns published website content overrides
  if (req.method === 'GET') {
    const json = await callGoogleScript('get_content', {}, 10_000);
    if (!json || !json.content) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ content: null, source: 'default' });
    }

    // Never hand the browser content the site can't display; fall back to defaults instead.
    const parsed = siteContentSchema.safeParse(json.content);
    if (!parsed.success) {
      console.error('Stored site content is invalid, serving defaults:', describeContentIssues(parsed.error));
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ content: null, source: 'default' });
    }

    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120');
    return res.status(200).json({ content: parsed.data, source: 'sheets' });
  }

  // Protected POST: saves updated website content (requires valid HttpOnly admin session)
  if (req.method === 'POST') {
    res.setHeader('Cache-Control', 'no-store');
    const origin = typeof req.headers.origin === 'string' ? req.headers.origin : undefined;
    const host = typeof req.headers.host === 'string' ? req.headers.host : undefined;
    if (!isAllowedOrigin(origin, host)) {
      return res.status(403).json({ error: 'Forbidden origin' });
    }

    const session = await getLiveAdminSession(req);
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

    const parsed = siteContentSchema.safeParse(content);
    if (!parsed.success) {
      return res.status(400).json({
        error: `Not saved. Please fix: ${describeContentIssues(parsed.error)}`,
      });
    }

    const serialized = JSON.stringify(parsed.data);
    if (serialized.length > 200_000) {
      return res.status(413).json({ error: 'Content payload is too large (max 200 KB).' });
    }

    const saved = await callGoogleScript('save_content', { contentJson: serialized });
    if (!saved) {
      return res.status(502).json({ error: 'Could not save content right now. Please try again later.' });
    }

    return res.status(200).json({ success: true });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
}
