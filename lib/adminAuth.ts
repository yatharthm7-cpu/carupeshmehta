import crypto from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';

export const ADMIN_COOKIE_NAME = 'rma_admin_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

function getSigningSecret(): string {
  const secret =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.GOOGLE_APPS_SCRIPT_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim();
  if (!secret) {
    throw new Error('Admin session secret is not configured');
  }
  return secret;
}

/**
 * Constant-time string comparison via SHA-256 digests to prevent timing attacks.
 */
export function timingSafeEqualStr(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function createSessionToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: username,
      iat: Date.now(),
      exp: Date.now() + SESSION_TTL_MS,
      nonce: crypto.randomBytes(12).toString('hex'),
    })
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');

  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): { valid: boolean; username?: string } {
  if (!token || !token.includes('.')) return { valid: false };
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return { valid: false };

  try {
    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(payload)
      .digest('base64url');

    if (!timingSafeEqualStr(sig, expectedSig)) {
      return { valid: false };
    }

    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (typeof decoded.exp !== 'number' || Date.now() > decoded.exp) {
      return { valid: false };
    }

    return { valid: true, username: typeof decoded.sub === 'string' ? decoded.sub : 'admin' };
  } catch {
    return { valid: false };
  }
}

export function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

export function getAdminSessionFromRequest(req: IncomingMessage): { valid: boolean; username?: string } {
  const rawCookie = typeof req.headers.cookie === 'string' ? req.headers.cookie : undefined;
  const cookies = parseCookieHeader(rawCookie);
  return verifySessionToken(cookies[ADMIN_COOKIE_NAME]);
}

export function setAdminSessionCookie(res: ServerResponse, token: string) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isProd) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearAdminSessionCookie(res: ServerResponse) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `${ADMIN_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    'Max-Age=0',
  ];
  if (isProd) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}
