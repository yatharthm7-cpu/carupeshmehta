import type { IncomingMessage, ServerResponse } from 'http';
import { SECURITY_HEADERS, createRateLimiter, isAllowedOrigin } from '../lib/security.js';
import {
  timingSafeEqualStr,
  createSessionToken,
  getAdminSessionFromRequest,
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

const checkLoginRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5,
});

const checkOtpRateLimit = createRateLimiter({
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

  // Login (Step 1: Password -> Email OTP) or Verify (Step 2: 6-digit OTP -> Session)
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
      const { allowed, retryAfterSeconds } = checkOtpRateLimit(`admin-otp:${clientIp}`);
      if (!allowed) {
        res.setHeader('Retry-After', String(retryAfterSeconds));
        return res.status(429).json({
          error: 'Too many OTP verification attempts. Please wait 15 minutes.',
        });
      }

      if (typeof otp !== 'string' || !/^\d{6}$/.test(otp.trim())) {
        return res.status(400).json({ error: 'Please enter the 6-digit verification code.' });
      }

      const check = verifyOtpChallengeFromRequest(req, otp);
      if (check.expired) {
        return res.status(401).json({
          error: 'Verification code expired (5-minute limit). Please sign in again to request a new code.',
        });
      }
      if (!check.valid) {
        return res.status(401).json({ error: 'Invalid verification code. Please try again.' });
      }

      const sessionToken = createSessionToken(check.username || 'admin');
      setSessionAndClearOtpCookies(res, sessionToken);
      return res.status(200).json({ authenticated: true, username: check.username || 'admin' });
    }

    // STEP 1: Verify Username & Password, then send 6-digit OTP to admin@carupeshmehta.com
    const { allowed, retryAfterSeconds } = checkLoginRateLimit(`admin-login:${clientIp}`);
    if (!allowed) {
      res.setHeader('Retry-After', String(retryAfterSeconds));
      return res.status(429).json({
        error: 'Too many login attempts. Please wait 15 minutes before trying again.',
      });
    }

    if (typeof username !== 'string' || typeof password !== 'string' || password.length === 0) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const expectedUsername = process.env.ADMIN_USERNAME?.trim() || 'admin';
    const userOk = timingSafeEqualStr(username.trim().toLowerCase(), expectedUsername.toLowerCase());
    const passOk = timingSafeEqualStr(password, configuredPassword);

    if (!userOk || !passOk) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL?.trim();
    const scriptSecret = process.env.GOOGLE_APPS_SCRIPT_SECRET?.trim() || '';
    if (!scriptUrl) {
      return res.status(503).json({
        error: 'GOOGLE_APPS_SCRIPT_URL is required to send the 2FA Email OTP.',
      });
    }

    const sixDigitOtp = generateSixDigitOtp();

    try {
      const response = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({
          secret: scriptSecret,
          type: 'send_admin_otp',
          otp: sixDigitOtp,
          username: expectedUsername,
        }),
      });

      const text = await response.text();
      const json = JSON.parse(text);
      if (!response.ok || json?.success === false) {
        return res.status(502).json({
          error:
            json?.error ||
            'Could not send 2FA verification email. Ensure the latest Code.gs is deployed as a New Version.',
        });
      }
    } catch {
      return res.status(502).json({
        error:
          'Could not reach Google Apps Script to send 2FA OTP. Ensure the latest Code.gs is deployed as a New Version.',
      });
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
