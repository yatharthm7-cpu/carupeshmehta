import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Nodemailer transporter setup
  const createTransporter = () => {
    if (!process.env.SMTP_HOST || !process.env.SMTP_PORT || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.warn("SMTP credentials not fully provided. Emails will not be sent.");
      return null;
    }
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT, 10),
      secure: process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  };

  const transporter = createTransporter();
  const FIRM_EMAIL = process.env.FIRM_EMAIL || 'admin@carupeshmehta.com';

  app.post('/api/contact', async (req, res) => {
    try {
      const { name, email, subject, message } = req.body;
      
      if (!name || !email || !subject || !message) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      if (transporter) {
        await transporter.sendMail({
          from: `"Website Contact Form" <${process.env.SMTP_USER}>`,
          to: FIRM_EMAIL,
          replyTo: email,
          subject: `New Message: ${subject}`,
          text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
        });
      } else {
        console.log(`[Mock Email] To: ${FIRM_EMAIL}, Subject: ${subject}`);
      }

      res.status(200).json({ success: true });
    } catch (error) {
      console.error('Error sending email:', error);
      res.status(500).json({ error: 'Failed to send email' });
    }
  });

  app.post('/api/schedule', async (req, res) => {
    try {
      const { name, email, date, time, serviceType } = req.body;
      
      if (!name || !email || !date || !time || !serviceType) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      if (transporter) {
        await transporter.sendMail({
          from: `"Website Schedule Form" <${process.env.SMTP_USER}>`,
          to: FIRM_EMAIL,
          replyTo: email,
          subject: `New Consultation Request: ${serviceType}`,
          text: `Name: ${name}\nEmail: ${email}\nPreferred Date: ${date}\nPreferred Time: ${time}\nService Interest: ${serviceType}`,
        });
      } else {
        console.log(`[Mock Email] To: ${FIRM_EMAIL}, Subject: Consultation Request for ${serviceType}`);
      }

      res.status(200).json({ success: true });
    } catch (error) {
      console.error('Error sending email:', error);
      res.status(500).json({ error: 'Failed to send email' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
