import crypto from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';
import { callGoogleScript } from './security.js';

export const ADMIN_COOKIE_NAME = 'rma_admin_session';
export const ADMIN_OTP_COOKIE_NAME = 'rma_admin_otp';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MIN_SESSION_SECRET_LENGTH = 32;

/**
 * The signing key must be its own random value. It never falls back to the
 * admin password or the Apps Script secret, so a stolen cookie can't be used
 * to guess either of them offline.
 */
export function isSessionSecretConfigured(): boolean {
  return (process.env.ADMIN_SESSION_SECRET?.trim().length || 0) >= MIN_SESSION_SECRET_LENGTH;
}

function getSigningSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < MIN_SESSION_SECRET_LENGTH) {
    throw new Error(`ADMIN_SESSION_SECRET must be set to at least ${MIN_SESSION_SECRET_LENGTH} random characters`);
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

/**
 * Admin password check.
 * Preferred: ADMIN_PASSWORD_HASH = "scrypt$N$r$p$salt$hash" (made by scripts/hash-admin-password.mjs),
 * so the real password is never stored anywhere. ADMIN_PASSWORD (plain text) still works as a fallback.
 */
const SCRYPT_MAXMEM = 128 * 1024 * 1024;

export function isAdminPasswordConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD_HASH?.trim() || process.env.ADMIN_PASSWORD?.trim());
}

export function verifyAdminPassword(password: string): boolean {
  const stored = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (stored) {
    const parts = stored.split('$');
    if (parts.length !== 6 || parts[0] !== 'scrypt') {
      console.error('ADMIN_PASSWORD_HASH is not in the expected scrypt$N$r$p$salt$hash format.');
      return false;
    }
    const [, nStr, rStr, pStr, saltB64, hashB64] = parts;
    const N = Number(nStr);
    const r = Number(rStr);
    const p = Number(pStr);
    if (!Number.isInteger(N) || !Number.isInteger(r) || !Number.isInteger(p) || N < 16384) {
      console.error('ADMIN_PASSWORD_HASH has invalid scrypt parameters.');
      return false;
    }
    try {
      const expected = Buffer.from(hashB64, 'base64url');
      const actual = crypto.scryptSync(password, Buffer.from(saltB64, 'base64url'), expected.length, {
        N,
        r,
        p,
        maxmem: SCRYPT_MAXMEM,
      });
      return expected.length >= 32 && crypto.timingSafeEqual(actual, expected);
    } catch {
      return false;
    }
  }

  const plain = process.env.ADMIN_PASSWORD?.trim();
  if (!plain) return false;
  return timingSafeEqualStr(password, plain);
}

function signPayload(payloadObj: Record<string, unknown>): string {
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function readSignedPayload(token: string | undefined): Record<string, any> | null {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  try {
    const expectedSig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
    if (!timingSafeEqualStr(sig, expectedSig)) return null;
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return decoded && typeof decoded === 'object' ? decoded : null;
  } catch {
    return null;
  }
}

/**
 * `epoch` is the current session epoch from Apps Script. Signing out changes it,
 * which ends every sign-in issued before.
 */
export function createSessionToken(username: string, epoch: string): string {
  return signPayload({
    sub: username,
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
    ep: epoch,
    nonce: crypto.randomBytes(12).toString('hex'),
  });
}

export function verifySessionToken(token: string | undefined): { valid: boolean; username?: string; epoch?: string } {
  const decoded = readSignedPayload(token);
  if (!decoded) return { valid: false };
  if (typeof decoded.exp !== 'number' || Date.now() > decoded.exp) return { valid: false };
  if (typeof decoded.ep !== 'string') return { valid: false };
  return {
    valid: true,
    username: typeof decoded.sub === 'string' ? decoded.sub : 'admin',
    epoch: decoded.ep,
  };
}

export function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      // Ignore malformed cookie values instead of crashing the request
    }
  }
  return cookies;
}

/** Checks only the cookie's signature and expiry (no network call). */
export function getAdminSessionFromRequest(req: IncomingMessage): { valid: boolean; username?: string; epoch?: string } {
  const rawCookie = typeof req.headers.cookie === 'string' ? req.headers.cookie : undefined;
  const cookies = parseCookieHeader(rawCookie);
  return verifySessionToken(cookies[ADMIN_COOKIE_NAME]);
}

/**
 * Full check for protected actions: valid cookie AND not ended by a sign-out.
 * Fails closed if Apps Script can't be reached.
 */
export async function getLiveAdminSession(req: IncomingMessage): Promise<{ valid: boolean; username?: string }> {
  const session = getAdminSessionFromRequest(req);
  if (!session.valid) return { valid: false };
  const json = await callGoogleScript('session_epoch', { action: 'get' }, 10_000);
  if (!json || typeof json.sessionEpoch !== 'string') return { valid: false };
  if (!timingSafeEqualStr(String(session.epoch), json.sessionEpoch)) return { valid: false };
  return { valid: true, username: session.username };
}

/** Ends every admin sign-in. Returns false if Apps Script couldn't be reached. */
export async function endAllAdminSessions(): Promise<boolean> {
  const json = await callGoogleScript('session_epoch', { action: 'bump' }, 10_000);
  return Boolean(json);
}

function cookieSecurePart(): string {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  return isProd ? '; Secure' : '';
}

export function clearAdminSessionCookie(res: ServerResponse) {
  const secure = cookieSecurePart();
  res.setHeader('Set-Cookie', [
    `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`,
    `${ADMIN_OTP_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`,
  ]);
}

export function generateSixDigitOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function createOtpChallengeToken(username: string, otp: string): string {
  const secret = getSigningSecret();
  const nonce = crypto.randomBytes(12).toString('hex');
  const otpHash = crypto.createHmac('sha256', secret).update(`${otp}:${nonce}`).digest('base64url');
  return signPayload({
    sub: username,
    otpHash,
    nonce,
    exp: Date.now() + OTP_TTL_MS,
  });
}

/**
 * Checks the emailed code against the challenge cookie.
 * `challengeId` is returned whenever the cookie itself is genuine (even if the
 * code is wrong) so callers can count attempts and mark the code as used.
 */
export function verifyOtpChallengeFromRequest(
  req: IncomingMessage,
  submittedOtp: string
): { valid: boolean; username?: string; expired?: boolean; challengeId?: string } {
  const rawCookie = typeof req.headers.cookie === 'string' ? req.headers.cookie : undefined;
  const cookies = parseCookieHeader(rawCookie);
  const decoded = readSignedPayload(cookies[ADMIN_OTP_COOKIE_NAME]);
  if (!decoded || typeof decoded.nonce !== 'string') return { valid: false };

  const challengeId = decoded.nonce;
  if (typeof decoded.exp !== 'number' || Date.now() > decoded.exp) {
    return { valid: false, expired: true, challengeId };
  }

  try {
    const expectedOtpHash = crypto
      .createHmac('sha256', getSigningSecret())
      .update(`${submittedOtp.trim()}:${challengeId}`)
      .digest('base64url');

    if (!timingSafeEqualStr(String(decoded.otpHash || ''), expectedOtpHash)) {
      return { valid: false, challengeId };
    }
    return { valid: true, username: typeof decoded.sub === 'string' ? decoded.sub : 'admin', challengeId };
  } catch {
    return { valid: false, challengeId };
  }
}

export function setOtpChallengeCookie(res: ServerResponse, token: string) {
  res.setHeader(
    'Set-Cookie',
    `${ADMIN_OTP_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${Math.floor(
      OTP_TTL_MS / 1000
    )}${cookieSecurePart()}`
  );
}

export function setSessionAndClearOtpCookies(res: ServerResponse, sessionToken: string) {
  const secure = cookieSecurePart();
  res.setHeader('Set-Cookie', [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(sessionToken)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${Math.floor(
      SESSION_TTL_MS / 1000
    )}${secure}`,
    `${ADMIN_OTP_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`,
  ]);
}
