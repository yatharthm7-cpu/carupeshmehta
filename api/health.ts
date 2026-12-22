import type { IncomingMessage, ServerResponse } from 'http';
import { SECURITY_HEADERS } from '../lib/security.js';

type ApiResponse = ServerResponse & {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => ApiResponse;
};

export default function handler(_req: IncomingMessage, res: ApiResponse) {
  for (const [header, value] of Object.entries(SECURITY_HEADERS)) {
    res.setHeader(header, value);
  }
  res.setHeader('Cache-Control', 'no-store');

  // Public endpoint: only says the site is up. Which services are configured is
  // not shared with visitors.
  return res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
}
