import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import {
  contactSchema,
  scheduleSchema,
  articleshipSchema,
  sanitizeHeader,
  sanitizeText,
  sanitizeFilename,
  SECURITY_HEADERS,
  PRODUCTION_CSP,
  createRateLimiter,
  isAllowedOrigin,
  createMailTransporter,
  forwardToGoogleScript,
} from './lib/security.js';

dotenv.config();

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
    if (!isAllowedOrigin(req.headers.origin, req.headers.host)) {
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

  // Health check endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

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

  app.post('/api/schedule', smallJsonParser, guardApiPost, async (req: Request, res: Response) => {
    try {
      const parsed = scheduleSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'Invalid input',
          details: parsed.error.issues.map((i) => i.message),
        });
      }

      const { name, email, phone, date, time, serviceType, website } = parsed.data;

      // Honeypot triggered: silently accept without sending email
      if (website && website.trim().length > 0) {
        return res.status(200).json({ success: true });
      }

      const safeName = sanitizeHeader(name);
      const safeEmail = sanitizeHeader(email);
      const safePhone = sanitizeHeader(phone || 'Not provided');
      const safeDate = sanitizeHeader(date);
      const safeTime = sanitizeHeader(time);
      const safeService = sanitizeHeader(serviceType);

      const sheetsResult = await forwardToGoogleScript('consultation', {
        name: safeName,
        email: safeEmail,
        phone: safePhone,
        serviceType: safeService,
        date: safeDate,
        time: safeTime,
      });

      if (sheetsResult.configured && !sheetsResult.ok) {
        console.error('Google Sheets consultation forward failed:', sheetsResult.error);
      }

      if (transporter) {
        await transporter.sendMail({
          from: `"Website Consultation Booking" <${process.env.SMTP_USER}>`,
          to: FIRM_EMAIL,
          replyTo: safeEmail,
          subject: `New Consultation Request: ${safeService}`,
          text: [
            `Name: ${safeName}`,
            `Email: ${safeEmail}`,
            `Phone: ${safePhone}`,
            `Service Interest: ${safeService}`,
            `Preferred Date: ${safeDate}`,
            `Preferred Time: ${safeTime}`,
          ].join('\n'),
        });
      } else if (!sheetsResult.configured) {
        console.info(`[Fallback Schedule] Received booking request for ${safeService}`);
      }

      return res.status(200).json({ success: true, delivered: Boolean(sheetsResult.ok || transporter) });
    } catch (error) {
      console.error('Error in /api/schedule:', error instanceof Error ? error.message : 'Unknown error');
      return res.status(500).json({ error: 'Unable to process request right now' });
    }
  });

  app.post('/api/articleship', articleshipJsonParser, guardApiPost, async (req: Request, res: Response) => {
    try {
      const parsed = articleshipSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'Invalid application details',
          details: parsed.error.issues.map((i) => i.message),
        });
      }

      const data = parsed.data;
      if (data.website && data.website.trim().length > 0) {
        return res.status(200).json({ success: true });
      }

      const safeName = sanitizeHeader(data.fullName);
      const safeEmail = sanitizeHeader(data.email);
      const safePhone = sanitizeHeader(data.phone);
      const safeCollege = sanitizeHeader(data.collegeName);
      const safeStatus = sanitizeHeader(data.academicStatus);
      const safeJoining = sanitizeHeader(data.preferredJoiningDate);
      const safeFilename = sanitizeFilename(data.resumeFileName);
      const safeAddress = sanitizeText(data.address);
      const safeVision5to15 = sanitizeText(data.careerVision5to15);
      const safeVision15to20 = sanitizeText(data.careerVision15to20);
      const areas = data.areasOfInterest
        .map((area) => (area === 'Other' && data.otherInterest ? `Other: ${sanitizeHeader(data.otherInterest)}` : sanitizeHeader(area)))
        .join(', ');

      const sheetsResult = await forwardToGoogleScript('articleship', {
        fullName: safeName,
        phone: safePhone,
        email: safeEmail,
        address: safeAddress,
        collegeName: safeCollege,
        academicStatus: safeStatus,
        areasOfInterest: areas,
        careerVision5to15: safeVision5to15,
        careerVision15to20: safeVision15to20,
        preferredJoiningDate: safeJoining,
        resumeFileName: safeFilename,
        resumeMimeType: data.resumeMimeType,
        resumeBase64: data.resumeBase64,
      });

      if (sheetsResult.configured && !sheetsResult.ok) {
        console.error('Google Sheets articleship forward failed:', sheetsResult.error);
      }

      if (transporter) {
        await transporter.sendMail({
          from: `"Articleship Application" <${process.env.SMTP_USER}>`,
          to: FIRM_EMAIL,
          replyTo: safeEmail,
          subject: `New Articleship Application: ${safeName}`,
          text: [
            `Full Name: ${safeName}`,
            `Phone Number: ${safePhone}`,
            `Email: ${safeEmail}`,
            `Address: ${safeAddress}`,
            `College / University: ${safeCollege}`,
            `Current Academic Status: ${safeStatus}`,
            `Areas of Interest: ${areas}`,
            `Preferred Joining Date: ${safeJoining}`,
            '',
            `Where do you see yourself in the professional career after 5-15 years?`,
            safeVision5to15,
            '',
            `Where do you see yourself after 15-20 years?`,
            safeVision15to20,
          ].join('\n'),
          attachments: [
            {
              filename: safeFilename,
              content: Buffer.from(data.resumeBase64, 'base64'),
              contentType: data.resumeMimeType,
            },
          ],
        });
      } else if (!sheetsResult.configured) {
        console.info(`[Fallback Articleship] Received application from ${safeName} (${safeFilename})`);
      }

      return res.status(200).json({ success: true, delivered: Boolean(sheetsResult.ok || transporter) });
    } catch (error) {
      console.error('Error in /api/articleship:', error instanceof Error ? error.message : 'Unknown error');
      return res.status(500).json({ error: 'Unable to process application right now' });
    }
  });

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
