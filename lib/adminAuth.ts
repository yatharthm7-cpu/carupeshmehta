import crypto from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';

export const ADMIN_COOKIE_NAME = 'rma_admin_session';
export const ADMIN_OTP_COOKIE_NAME = 'rma_admin_otp';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes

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

export function generateSixDigitOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function createOtpChallengeToken(username: string, otp: string): string {
  const secret = getSigningSecret();
  const nonce = crypto.randomBytes(12).toString('hex');
  const otpHash = crypto.createHmac('sha256', secret).update(`${otp}:${nonce}`).digest('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      sub: username,
      otpHash,
      nonce,
      exp: Date.now() + OTP_TTL_MS,
    })
  ).toString('base64url');

  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyOtpChallengeFromRequest(
  req: IncomingMessage,
  submittedOtp: string
): { valid: boolean; username?: string; expired?: boolean } {
  const rawCookie = typeof req.headers.cookie === 'string' ? req.headers.cookie : undefined;
  const cookies = parseCookieHeader(rawCookie);
  const token = cookies[ADMIN_OTP_COOKIE_NAME];
  if (!token || !token.includes('.')) return { valid: false };

  const [payload, sig] = token.split('.');
  if (!payload || !sig) return { valid: false };

  try {
    const secret = getSigningSecret();
    const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
    if (!timingSafeEqualStr(sig, expectedSig)) return { valid: false };

    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (typeof decoded.exp !== 'number' || Date.now() > decoded.exp) {
      return { valid: false, expired: true };
    }

    const expectedOtpHash = crypto
      .createHmac('sha256', secret)
      .update(`${submittedOtp.trim()}:${decoded.nonce}`)
      .digest('base64url');

    if (!timingSafeEqualStr(String(decoded.otpHash || ''), expectedOtpHash)) {
      return { valid: false };
    }

    return { valid: true, username: typeof decoded.sub === 'string' ? decoded.sub : 'admin' };
  } catch {
    return { valid: false };
  }
}

export function setOtpChallengeCookie(res: ServerResponse, token: string) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `${ADMIN_OTP_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${Math.floor(OTP_TTL_MS / 1000)}`,
  ];
  if (isProd) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function setSessionAndClearOtpCookies(res: ServerResponse, sessionToken: string) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const securePart = isProd ? '; Secure' : '';
  res.setHeader('Set-Cookie', [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(sessionToken)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}${securePart}`,
    `${ADMIN_OTP_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${securePart}`,
  ]);
}
