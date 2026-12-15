import type { IncomingMessage, ServerResponse } from 'http';
import { SECURITY_HEADERS } from '../lib/security.js';

type VercelResponse = ServerResponse & {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => VercelResponse;
};

export default function handler(_req: IncomingMessage, res: VercelResponse) {
  for (const [header, value] of Object.entries(SECURITY_HEADERS)) {
    res.setHeader(header, value);
  }
  res.setHeader('Cache-Control', 'no-store');

  return res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    googleSheetsConfigured: Boolean(process.env.GOOGLE_APPS_SCRIPT_URL),
    webhookSecretConfigured: Boolean(process.env.GOOGLE_APPS_SCRIPT_SECRET),
    smtpConfigured: Boolean(
      process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && process.env.SMTP_PASS
    ),
  });
}
