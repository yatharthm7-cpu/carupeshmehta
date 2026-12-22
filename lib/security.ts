import nodemailer from 'nodemailer';
import { z } from 'zod';
import {
  validateAppointmentDate,
  isValidBusinessTime,
  isStrictEmail,
  isStrictPersonName,
  parseDateToISO,
  formatISOToDDMMYYYY,
} from './holidays.js';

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
  name: z
    .string()
    .trim()
    .min(2, 'Name is too short')
    .max(100, 'Name is too long')
    .refine(isStrictPersonName, 'Name must contain letters only (no numbers)'),
  email: z
    .string()
    .trim()
    .max(160, 'Email is too long')
    .refine(isStrictEmail, 'Please enter a valid email address (e.g. name@gmail.com)'),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'Phone number must be exactly 10 digits'),
  date: z
    .string()
    .trim()
    .superRefine((val, ctx) => {
      const err = validateAppointmentDate(val);
      if (err) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: err });
      }
    }),
  time: z
    .string()
    .trim()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Invalid time format (HH:MM)')
    .refine(isValidBusinessTime, 'Appointments are only available between 11:00 AM and 6:00 PM'),
  serviceType: z.string().trim().min(2, 'Service is required').max(120, 'Service name is too long'),
  website: z.string().max(200).optional(), // Honeypot field
});

export const ALLOWED_RESUME_MIMES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;

export const MAX_RESUME_BYTES = 2 * 1024 * 1024; // 2 MB

export function isFutureDateString(dateStr: string): boolean {
  const iso = parseDateToISO(dateStr);
  if (!iso) return false;
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return iso > todayStr;
}

export function normalizeToDDMMYYYY(dateStr: string): string {
  const iso = parseDateToISO(dateStr);
  return iso ? formatISOToDDMMYYYY(iso) : dateStr;
}

export function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
}

export const articleshipSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name is required')
      .max(100, 'Full name is too long')
      .refine(isStrictPersonName, 'Full name must contain letters only (no numbers)'),
    phone: z.string().trim().regex(/^\d{10}$/, 'Phone number must be exactly 10 digits'),
    address: z.string().trim().min(5, 'Address is required').max(400, 'Address is too long'),
    email: z
      .string()
      .trim()
      .max(160, 'Email is too long')
      .refine(isStrictEmail, 'Please enter a valid email address (e.g. name@gmail.com)'),
    areasOfInterest: z
      .array(z.string().trim().min(1).max(80))
      .min(1, 'Please select at least one Area of Interest')
      .max(10, 'Too many areas selected'),
    otherInterest: z.string().trim().max(120, 'Other interest is too long').optional().or(z.literal('')),
    careerVision5to15: z
      .string()
      .trim()
      .max(2000, 'Response is too long')
      .optional()
      .or(z.literal('')),
    careerVision15to20: z
      .string()
      .trim()
      .max(2000, 'Response is too long')
      .optional()
      .or(z.literal('')),
    preferredJoiningDate: z
      .string()
      .trim()
      .refine((val) => parseDateToISO(val) !== null, 'Please enter a valid joining date in DD/MM/YYYY format')
      .refine((val) => isFutureDateString(val), 'Preferred joining date must be a future date'),
    resumeFileName: z
      .string()
      .trim()
      .min(3, 'Resume / CV file is required')
      .max(160, 'Filename is too long')
      .refine((val) => /\.(pdf|doc|docx)$/i.test(val), 'Resume must be a PDF, DOC, or DOCX file'),
    resumeMimeType: z.enum(ALLOWED_RESUME_MIMES, {
      error: 'Resume must be a PDF, DOC, or DOCX file',
    }),
    resumeBase64: z
      .string()
      .min(20, 'Resume / CV file is required')
      .max(3_000_000, 'Resume file must be 2 MB or smaller')
      .regex(/^[A-Za-z0-9+/=]+$/, 'Invalid resume file encoding'),
    website: z.string().max(200).optional(), // Honeypot field
  })
  .refine(
    (data) => !data.areasOfInterest.includes('Other') || (data.otherInterest && data.otherInterest.trim().length >= 2),
    {
      message: 'Please specify your "Other" area of interest',
      path: ['otherInterest'],
    }
  );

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

/** The site's own public addresses, always accepted as request origins. */
const SITE_ORIGINS = ['https://carupeshmehta.com', 'https://www.carupeshmehta.com'];

/**
 * The host the browser asked for. Behind the hosting's reverse proxy the Host header
 * is the internal upstream (e.g. localhost:3000), so prefer the proxy's
 * X-Forwarded-Host. Browsers cannot set either header on a cross-site request, so
 * this stays safe for the Origin check below.
 */
export function requestHost(headers: Record<string, string | string[] | undefined>): string | undefined {
  const forwarded = headers['x-forwarded-host'];
  const raw = (Array.isArray(forwarded) ? forwarded[0] : forwarded) || headers.host;
  const value = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === 'string' && value ? value.split(',')[0].trim() : undefined;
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

    if (SITE_ORIGINS.includes(parsedOrigin.origin)) {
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

/**
 * Call the Google Apps Script Web App. Returns the parsed JSON when the script
 * answered { success: true }, otherwise null. Details are logged on the server
 * only (the hosting's worker log) and never returned to the browser.
 */
export async function callGoogleScript(
  type: string,
  payload: Record<string, unknown> = {},
  timeoutMs = 15_000
): Promise<Record<string, any> | null> {
  const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL?.trim();
  const secret = process.env.GOOGLE_APPS_SCRIPT_SECRET?.trim();
  if (!scriptUrl || !secret) {
    console.error(`Apps Script "${type}": GOOGLE_APPS_SCRIPT_URL or GOOGLE_APPS_SCRIPT_SECRET is not set.`);
    return null;
  }

  try {
    if (new URL(scriptUrl).protocol !== 'https:') {
      console.error(`Apps Script "${type}": GOOGLE_APPS_SCRIPT_URL must use HTTPS.`);
      return null;
    }

    const response = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({ ...payload, secret, type }),
    });

    const text = await response.text();
    if (!response.ok) {
      console.error(`Apps Script "${type}": HTTP ${response.status}`);
      return null;
    }

    const json = JSON.parse(text);
    if (!json || json.success !== true) {
      console.error(`Apps Script "${type}" failed:`, json?.error || 'no success flag');
      return null;
    }
    return json;
  } catch (error) {
    console.error(`Apps Script "${type}" unreachable:`, error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
}

export interface SharedRateLimitCheck {
  key: string;
  max: number;
  windowSeconds: number;
}

/**
 * Attempt counter shared by every server copy (kept in Apps Script's cache).
 * Fails closed: if the counter can't be reached, the attempt is not allowed.
 */
export async function checkSharedRateLimit(checks: SharedRateLimitCheck[]): Promise<{
  available: boolean;
  allowed: boolean;
  retryAfterSeconds: number;
  sessionEpoch?: string;
}> {
  const json = await callGoogleScript('rate_limit', { checks }, 10_000);
  if (!json) {
    return { available: false, allowed: false, retryAfterSeconds: 60 };
  }
  return {
    available: true,
    allowed: json.allowed === true,
    retryAfterSeconds: Math.max(1, Number(json.retryAfterSeconds) || 0),
    sessionEpoch: typeof json.sessionEpoch === 'string' ? json.sessionEpoch : undefined,
  };
}

/**
 * Forward validated submissions securely to a Google Apps Script Web App
 * (which logs to Google Sheets, saves resumes to Google Drive, and emails notifications).
 */
export async function forwardToGoogleScript(
  type: 'articleship' | 'consultation',
  payload: Record<string, unknown>
): Promise<{ configured: boolean; ok: boolean; error?: string }> {
  const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL?.trim();
  if (!scriptUrl) {
    return { configured: false, ok: false };
  }

  try {
    const parsedUrl = new URL(scriptUrl);
    if (parsedUrl.protocol !== 'https:') {
      return { configured: true, ok: false, error: 'GOOGLE_APPS_SCRIPT_URL must use HTTPS' };
    }
  } catch {
    return { configured: true, ok: false, error: 'Invalid GOOGLE_APPS_SCRIPT_URL' };
  }

  const secret = process.env.GOOGLE_APPS_SCRIPT_SECRET?.trim() || '';

  const response = await fetch(scriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    redirect: 'follow',
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({
      secret,
      type,
      ...payload,
    }),
  });

  if (!response.ok) {
    return { configured: true, ok: false, error: `Apps Script responded with HTTP ${response.status}` };
  }

  const text = await response.text();
  try {
    const json = JSON.parse(text);
    if (json && json.success === false) {
      return { configured: true, ok: false, error: json.error || 'Apps Script rejected request' };
    }
    if (json && json.success === true) {
      return { configured: true, ok: true };
    }
  } catch {
    // If Apps Script returned an HTML login/error page, deployment access is likely not set to "Anyone"
    if (text.includes('<!DOCTYPE html') || text.includes('<html')) {
      return {
        configured: true,
        ok: false,
        error: 'Google Apps Script returned an HTML page instead of JSON. Ensure Web App access is set to "Anyone".',
      };
    }
  }

  return { configured: true, ok: true };
}
