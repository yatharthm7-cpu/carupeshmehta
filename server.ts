import express, { Request, Response, NextFunction, RequestHandler } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import {
  contactSchema,
  sanitizeHeader,
  sanitizeText,
  SECURITY_HEADERS,
  PRODUCTION_CSP,
  createRateLimiter,
  isAllowedOrigin,
  requestHost,
  createMailTransporter,
} from './lib/security.js';
// API route handlers
import adminAuthHandler from './api/admin-auth.js';
import contentHandler from './api/content.js';
import submissionsHandler from './api/submissions.js';
import scheduleHandler from './api/schedule.js';
import articleshipHandler from './api/articleship.js';
import healthHandler from './api/health.js';

// Settings come from .env. Each deploy replaces deploys/current, so the live server
// keeps its .env in the website home folder (two levels up, outside public_html);
// a .env next to the app (local development) is read first and wins.
dotenv.config({
  path: [path.resolve(process.cwd(), '.env'), path.resolve(process.cwd(), '..', '..', '.env')],
  quiet: true,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ApiHandler = (req: any, res: any) => unknown;

function mountHandler(handler: ApiHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res)).catch(next);
  };
}

async function startServer() {
  const app = express();
  const isProduction = process.env.NODE_ENV === 'production';
  const PORT = Number.parseInt(process.env.PORT || '3000', 10) || 3000;

  // Hide Express fingerprint & trust single reverse proxy for accurate req.ip
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers on all responses
  app.use((_req: Request, res: Response, next: NextFunction) => {
    for (const [header, value] of Object.entries(SECURITY_HEADERS)) {
      res.setHeader(header, value);
    }
    if (isProduction) {
      res.setHeader('Content-Security-Policy', PRODUCTION_CSP);
    }
    if (_req.path === '/admin' || _req.path.startsWith('/admin/')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      res.setHeader('Cache-Control', 'no-store');
    } else if (_req.path.startsWith('/api/')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    next();
  });

  // Strict JSON payload size cap to mitigate DoS (articleship route uses its own 4mb cap for 2MB base64 resume)
  const smallJsonParser = express.json({ limit: '16kb', strict: true });
  const articleshipJsonParser = express.json({ limit: '4mb', strict: true });

  // Origin check + sliding-window rate limiting for API write endpoints
  const checkApiRateLimit = createRateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5,
  });

  const guardApiPost = (req: Request, res: Response, next: NextFunction) => {
    if (!isAllowedOrigin(req.headers.origin, requestHost(req.headers))) {
      return res.status(403).json({ error: 'Forbidden origin' });
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const { allowed, retryAfterSeconds } = checkApiRateLimit(`${req.path}:${clientIp}`);
    if (!allowed) {
      res.setHeader('Retry-After', String(retryAfterSeconds));
      return res.status(429).json({
        error: 'Too many requests. Please try again later.',
      });
    }

    next();
  };

  // Nodemailer transporter setup
  const transporter = createMailTransporter();
  if (!transporter) {
    console.warn('SMTP credentials not fully provided. Emails will run in fallback mode.');
  }
  const FIRM_EMAIL = process.env.FIRM_EMAIL || 'admin@carupeshmehta.com';

  app.get('/api/health', mountHandler(healthHandler));

  app.post('/api/contact', smallJsonParser, guardApiPost, async (req: Request, res: Response) => {
    try {
      const parsed = contactSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'Invalid input',
          details: parsed.error.issues.map((i) => i.message),
        });
      }

      const { name, email, subject, message, website } = parsed.data;

      // Honeypot triggered: silently accept to avoid tipping off bots
      if (website && website.trim().length > 0) {
        return res.status(200).json({ success: true });
      }

      const safeName = sanitizeHeader(name);
      const safeEmail = sanitizeHeader(email);
      const safeSubject = sanitizeHeader(subject);
      const safeMessage = sanitizeText(message);

      if (transporter) {
        await transporter.sendMail({
          from: `"Website Contact Form" <${process.env.SMTP_USER}>`,
          to: FIRM_EMAIL,
          replyTo: safeEmail,
          subject: `New Message: ${safeSubject}`,
          text: `Name: ${safeName}\nEmail: ${safeEmail}\n\nMessage:\n${safeMessage}`,
        });
      } else {
        console.info(`[Fallback Contact] Received inquiry for ${FIRM_EMAIL}`);
      }

      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('Error in /api/contact:', error instanceof Error ? error.message : 'Unknown error');
      return res.status(500).json({ error: 'Unable to process request right now' });
    }
  });

  // API handlers from /api
  const adminJsonParser = express.json({ limit: '16kb', strict: true });
  const contentJsonParser = express.json({ limit: '256kb', strict: true });
  app.all('/api/admin-auth', adminJsonParser, mountHandler(adminAuthHandler));
  app.all('/api/content', contentJsonParser, mountHandler(contentHandler));
  app.all('/api/submissions', mountHandler(submissionsHandler));
  app.all('/api/schedule', smallJsonParser, mountHandler(scheduleHandler));
  app.all('/api/articleship', articleshipJsonParser, mountHandler(articleshipHandler));
  // Catch-all for unknown /api/* routes (return JSON 404 instead of index.html)
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found' });
  });

  // Central error handler (handles malformed JSON without leaking stack traces)
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON payload' });
    }
    console.error('Unhandled server error:', err instanceof Error ? err.message : 'Unknown error');
    return res.status(500).json({ error: 'Internal server error' });
  });

  // Vite middleware for development or static build in production
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(
      express.static(distPath, {
        etag: true,
        maxAge: '1d',
        index: false,
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  // Graceful shutdown
  const shutdown = (signal: string) => {
    console.log(`Received ${signal}. Closing server gracefully...`);
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer();
