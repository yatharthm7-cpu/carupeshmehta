import type { IncomingMessage, ServerResponse } from 'http';
import { SECURITY_HEADERS, createRateLimiter, isAllowedOrigin } from '../lib/security.js';
import {
  timingSafeEqualStr,
  createSessionToken,
  getAdminSessionFromRequest,
  setAdminSessionCookie,
  clearAdminSessionCookie,
} from '../lib/adminAuth.js';

type VercelRequest = IncomingMessage & {
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
};

type VercelResponse = ServerResponse & {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => VercelResponse;
};

const checkLoginRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5,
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

  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : undefined;
  const host = typeof req.headers.host === 'string' ? req.headers.host : undefined;

  // Check current session
  if (req.method === 'GET') {
    const session = getAdminSessionFromRequest(req);
    return res.status(200).json({
      authenticated: session.valid,
      username: session.username || null,
      adminConfigured: Boolean(process.env.ADMIN_PASSWORD?.trim()),
    });
  }

  // Logout
  if (req.method === 'DELETE') {
    if (!isAllowedOrigin(origin, host)) {
      return res.status(403).json({ error: 'Forbidden origin' });
    }
    clearAdminSessionCookie(res);
    return res.status(200).json({ authenticated: false });
  }

  // Login
  if (req.method === 'POST') {
    if (!isAllowedOrigin(origin, host)) {
      return res.status(403).json({ error: 'Forbidden origin' });
    }

    const configuredPassword = process.env.ADMIN_PASSWORD?.trim();
    if (!configuredPassword) {
      return res.status(503).json({
        error: 'Admin login is not configured yet. Please set ADMIN_PASSWORD in Vercel Environment Variables.',
      });
    }

    const clientIp = getClientIp(req);
    const { allowed, retryAfterSeconds } = checkLoginRateLimit(`admin-login:${clientIp}`);
    if (!allowed) {
      res.setHeader('Retry-After', String(retryAfterSeconds));
      return res.status(429).json({
        error: 'Too many login attempts. Please wait 15 minutes before trying again.',
      });
    }

    let body: unknown = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ error: 'Invalid JSON payload' });
      }
    }

    const { username = 'admin', password = '' } = (body || {}) as Record<string, unknown>;
    if (typeof username !== 'string' || typeof password !== 'string' || password.length === 0) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const expectedUsername = process.env.ADMIN_USERNAME?.trim() || 'admin';
    const userOk = timingSafeEqualStr(username.trim().toLowerCase(), expectedUsername.toLowerCase());
    const passOk = timingSafeEqualStr(password, configuredPassword);

    if (!userOk || !passOk) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const token = createSessionToken(expectedUsername);
    setAdminSessionCookie(res, token);
    return res.status(200).json({ authenticated: true, username: expectedUsername });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
