import nodemailer from 'nodemailer';
import { z } from 'zod';

/**
 * Strip CR, LF, and ASCII control characters to prevent SMTP header injection.
 */
export function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n\x00-\x1F\x7F]+/g, ' ').trim();
}

/**
 * Strip null bytes and non-printable control characters (preserving newlines/tabs for message bodies).
 */
export function sanitizeText(value: string): string {
  return value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/g, '').trim();
}

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is too short').max(100, 'Name is too long'),
  email: z.string().trim().email('Invalid email address').max(160, 'Email is too long'),
  subject: z.string().trim().min(2, 'Subject is too short').max(160, 'Subject is too long'),
  message: z.string().trim().min(5, 'Message is too short').max(3000, 'Message is too long'),
  website: z.string().max(200).optional(), // Honeypot field
});

export const scheduleSchema = z.object({
  name: z.string().trim().min(2, 'Name is too short').max(100, 'Name is too long'),
  email: z.string().trim().email('Invalid email address').max(160, 'Email is too long'),
  phone: z
    .string()
    .trim()
    .min(7, 'Phone number is too short')
    .max(25, 'Phone number is too long')
    .regex(/^[+\d\s()-]+$/, 'Invalid phone number format')
    .optional()
    .or(z.literal('')),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  time: z
    .string()
    .trim()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Invalid time format (HH:MM)'),
  serviceType: z.string().trim().min(2, 'Service is required').max(120, 'Service name is too long'),
  website: z.string().max(200).optional(), // Honeypot field
});

/**
 * Standard production security headers.
 */
export const PRODUCTION_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https:",
  "frame-src https://maps.google.com https://www.google.com",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

export const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

/**
 * In-memory sliding-window rate limiter with bounded cleanup.
 */
interface RateLimitEntry {
  timestamps: number[];
}

export function createRateLimiter(options: { windowMs: number; maxRequests: number }) {
  const store = new Map<string, RateLimitEntry>();
  const { windowMs, maxRequests } = options;

  return function checkRateLimit(key: string): { allowed: boolean; retryAfterSeconds: number } {
    const now = Date.now();
    const cutoff = now - windowMs;

    // Periodic pruning to prevent unbounded memory growth
    if (store.size > 2000) {
      for (const [k, entry] of store.entries()) {
        const active = entry.timestamps.filter((t) => t > cutoff);
        if (active.length === 0) {
          store.delete(k);
        } else {
          entry.timestamps = active;
        }
      }
    }

    const entry = store.get(key) || { timestamps: [] };
    entry.timestamps = entry.timestamps.filter((t) => t > cutoff);

    if (entry.timestamps.length >= maxRequests) {
      const oldest = entry.timestamps[0];
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      store.set(key, entry);
      return { allowed: false, retryAfterSeconds };
    }

    entry.timestamps.push(now);
    store.set(key, entry);
    return { allowed: true, retryAfterSeconds: 0 };
  };
}

/**
 * Verify request Origin matches allowed hosts (protects POST APIs against cross-site abuse).
 */
export function isAllowedOrigin(origin: string | undefined, host: string | undefined): boolean {
  if (!origin) return true; // Same-origin non-CORS or server-to-server requests

  try {
    const parsedOrigin = new URL(origin);
    if (host && parsedOrigin.host === host) {
      return true;
    }

    const configuredOrigins = (process.env.ALLOWED_ORIGINS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (process.env.APP_URL) {
      configuredOrigins.push(process.env.APP_URL.trim());
    }

    return configuredOrigins.some((allowed) => {
      try {
        return new URL(allowed).origin === parsedOrigin.origin;
      } catch {
        return false;
      }
    });
  } catch {
    return false;
  }
}

/**
 * Create a hardened Nodemailer SMTP transporter with TLS and strict timeouts.
 */
export function createMailTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    return null;
  }

  const port = Number.parseInt(SMTP_PORT, 10);
  if (Number.isNaN(port) || port <= 0 || port > 65535) {
    console.warn('Invalid SMTP_PORT value. Email delivery disabled.');
    return null;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
    tls: {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true,
    },
  });
}
