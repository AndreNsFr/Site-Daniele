import nodemailer from 'nodemailer';
import { config } from './env.js';

let transporter = null;

export function getTransporter() {
  if (transporter) return transporter;

  if (!config.SMTP_HOST || !config.SMTP_USER || !config.SMTP_PASS) {
    console.warn('[EMAIL] Configuração SMTP incompleta. Emails não serão enviados.');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    secure: config.SMTP_PORT === 465,
    auth: {
      user: config.SMTP_USER,
      pass: config.SMTP_PASS,
    },
    pool: true,
    maxConnections: 3,
    rateDelta: 1000,
    rateLimit: 5,
  });

  transporter.verify((err) => {
    if (err) {
      console.error('[EMAIL] Falha na verificação SMTP:', err.message);
    } else {
      console.log('[EMAIL] SMTP conectado e verificado');
    }
  });

  return transporter;
}

export async function sendMail({ to, subject, html, text }) {
  const t = getTransporter();
  if (!t) {
    console.log('[EMAIL] Simulação (sem SMTP):', { to, subject });
    return { messageId: 'mock-' + Date.now() };
  }

  const info = await t.sendMail({
    from: config.EMAIL_REMETENTE || 'Studio Daniele Ferreira <noreply@studio.com>',
    to,
    subject,
    html,
    text,
  });

  return info;
}