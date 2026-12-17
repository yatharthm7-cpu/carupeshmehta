import type { IncomingMessage, ServerResponse } from 'http';
import {
  SECURITY_HEADERS,
  createRateLimiter,
  isAllowedOrigin,
  callGoogleScript,
  checkSharedRateLimit,
} from '../lib/security.js';
import {
  timingSafeEqualStr,
  createSessionToken,
  getAdminSessionFromRequest,
  getLiveAdminSession,
  endAllAdminSessions,
  isSessionSecretConfigured,
  clearAdminSessionCookie,
  generateSixDigitOtp,
  createOtpChallengeToken,
  verifyOtpChallengeFromRequest,
  setOtpChallengeCookie,
  setSessionAndClearOtpCookies,
} from '../lib/adminAuth.js';

type VercelRequest = IncomingMessage & {
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
};

type VercelResponse = ServerResponse & {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => VercelResponse;
};

// Quick first line of defence inside this one server copy. The real limits are
// the shared ones below (checkSharedRateLimit), which hold across every copy.
const checkLoginRateLimit = createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 5 });
const checkOtpRateLimit = createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 10 });

const FIFTEEN_MINUTES = 15 * 60;
const ONE_HOUR = 60 * 60;
const OTP_WINDOW = 5 * 60;

const UNAVAILABLE = 'Admin sign-in is temporarily unavailable. Please try again later.';

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  if (Array.isArray(forwarded) && forwarded.length > 0) return forwarded[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function tooMany(res: VercelResponse, retryAfterSeconds: number, message: string) {
  res.setHeader('Retry-After', String(retryAfterSeconds));
  return res.status(429).json({ error: message });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  for (const [header, value] of Object.entries(SECURITY_HEADERS)) {
    res.setHeader(header, value);
  }
  res.setHeader('Cache-Control', 'no-store');

  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : undefined;
  const host = typeof req.headers.host === 'string' ? req.headers.host : undefined;
  const adminConfigured = Boolean(process.env.ADMIN_PASSWORD?.trim()) && isSessionSecretConfigured();

  // Check current session
  if (req.method === 'GET') {
    const session = await getLiveAdminSession(req);
    return res.status(200).json({
      authenticated: session.valid,
      username: session.valid ? session.username || null : null,
      adminConfigured,
    });
  }

  // Logout: ends this and every other admin sign-in
  if (req.method === 'DELETE') {
    if (!isAllowedOrigin(origin, host)) {
      return res.status(403).json({ error: 'Forbidden origin' });
    }
    // Only a genuine admin cookie may end sessions, so strangers can't sign the admin out.
    const session = getAdminSessionFromRequest(req);
    let ended = true;
    if (session.valid) {
      ended = await endAllAdminSessions();
      if (!ended) console.error('Logout: could not reach Apps Script to end admin sessions.');
    }
    clearAdminSessionCookie(res);
    return res.status(200).json({ authenticated: false, allSessionsEnded: ended });
  }

  // Login (Step 1: Password -> Email OTP) or Verify (Step 2: 6-digit OTP -> Session)
  if (req.method === 'POST') {
    if (!isAllowedOrigin(origin, host)) {
      return res.status(403).json({ error: 'Forbidden origin' });
    }

    const configuredPassword = process.env.ADMIN_PASSWORD?.trim();
    if (!configuredPassword || !isSessionSecretConfigured()) {
      console.error('Admin login disabled: set ADMIN_PASSWORD and ADMIN_SESSION_SECRET (32+ random characters).');
      return res.status(503).json({ error: UNAVAILABLE });
    }

    let body: unknown = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ error: 'Invalid JSON payload' });
      }
    }

    const { step = 'login', username = 'admin', password = '', otp = '' } = (body || {}) as Record<
      string,
      unknown
    >;
    const clientIp = getClientIp(req);

    // STEP 2: Verify 6-digit Email OTP
    if (step === 'verify') {
      const local = checkOtpRateLimit(`admin-otp:${clientIp}`);
      if (!local.allowed) {
        return tooMany(res, local.retryAfterSeconds, 'Too many verification attempts. Please wait 15 minutes.');
      }

      if (typeof otp !== 'string' || !/^\d{6}$/.test(otp.trim())) {
        return res.status(400).json({ error: 'Please enter the 6-digit verification code.' });
      }

      const check = verifyOtpChallengeFromRequest(req, otp);
      if (!check.challengeId) {
        return res.status(401).json({ error: 'Your sign-in has expired. Please sign in again.' });
      }
      if (check.expired) {
        return res.status(401).json({
          error: 'Verification code expired (5-minute limit). Please sign in again to request a new code.',
        });
      }

      // Every attempt counts, right or wrong: at most 5 tries per emailed code,
      // and at most 10 per network address per 15 minutes.
      const attempts = await checkSharedRateLimit([
        { key: `admin-otp-ip:${clientIp}`, max: 10, windowSeconds: FIFTEEN_MINUTES },
        { key: `admin-otp-challenge:${check.challengeId}`, max: 5, windowSeconds: OTP_WINDOW },
      ]);
      if (!attempts.available) return res.status(503).json({ error: UNAVAILABLE });
      if (!attempts.allowed) {
        return tooMany(
          res,
          attempts.retryAfterSeconds,
          'Too many wrong codes. Please sign in again to get a new code.'
        );
      }

      if (!check.valid) {
        return res.status(401).json({ error: 'Invalid verification code. Please try again.' });
      }

      // Each code works only once.
      const consume = await checkSharedRateLimit([
        { key: `admin-otp-used:${check.challengeId}`, max: 1, windowSeconds: OTP_WINDOW },
      ]);
      if (!consume.available) return res.status(503).json({ error: UNAVAILABLE });
      if (!consume.allowed) {
        return res.status(401).json({ error: 'This code has already been used. Please sign in again.' });
      }
      if (!consume.sessionEpoch) return res.status(503).json({ error: UNAVAILABLE });

      const sessionToken = createSessionToken(check.username || 'admin', consume.sessionEpoch);
      setSessionAndClearOtpCookies(res, sessionToken);
      return res.status(200).json({ authenticated: true, username: check.username || 'admin' });
    }

    // STEP 1: Verify Username & Password, then send 6-digit OTP to admin@carupeshmehta.com
    const local = checkLoginRateLimit(`admin-login:${clientIp}`);
    if (!local.allowed) {
      return tooMany(res, local.retryAfterSeconds, 'Too many login attempts. Please wait 15 minutes before trying again.');
    }

    if (typeof username !== 'string' || typeof password !== 'string' || password.length === 0) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    // Shared limits: 5 tries per network address per 15 minutes, and 50 tries per hour
    // site-wide so guesses spread over many addresses are slowed down too.
    const attempts = await checkSharedRateLimit([
      { key: `admin-login-ip:${clientIp}`, max: 5, windowSeconds: FIFTEEN_MINUTES },
      { key: 'admin-login-all', max: 50, windowSeconds: ONE_HOUR },
    ]);
    if (!attempts.available) return res.status(503).json({ error: UNAVAILABLE });
    if (!attempts.allowed) {
      return tooMany(res, attempts.retryAfterSeconds, 'Too many login attempts. Please try again later.');
    }

    const expectedUsername = process.env.ADMIN_USERNAME?.trim() || 'admin';
    const userOk = timingSafeEqualStr(username.trim().toLowerCase(), expectedUsername.toLowerCase());
    const passOk = timingSafeEqualStr(password, configuredPassword);

    if (!userOk || !passOk) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const sixDigitOtp = generateSixDigitOtp();
    const sent = await callGoogleScript('send_admin_otp', { otp: sixDigitOtp, username: expectedUsername });
    if (!sent) {
      return res.status(502).json({ error: 'Could not send the verification email. Please try again later.' });
    }

    const challengeToken = createOtpChallengeToken(expectedUsername, sixDigitOtp);
    setOtpChallengeCookie(res, challengeToken);
    return res.status(200).json({
      otpRequired: true,
      message: 'A 6-digit verification code has been emailed to admin@carupeshmehta.com (valid for 5 minutes).',
    });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
