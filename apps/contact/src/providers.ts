import nodemailer from 'nodemailer';
import type { Config } from './config';

export interface Email {
  to: string[];
  replyTo: { name: string; email: string };
  subject: string;
  text: string;
  html: string;
}

export type SendEmail = (email: Email) => Promise<void>;

/** `Name <a@b.com>` or `a@b.com`. */
export function parseSender(from: string): { name?: string; email: string } {
  const m = from.match(/^\s*(.*?)\s*<([^<>]+)>\s*$/);
  if (!m) return { email: from.trim() };
  const name = m[1]!.replace(/^"|"$/g, '');
  return name ? { name, email: m[2]!.trim() } : { email: m[2]!.trim() };
}

function smtp(config: Config): SendEmail {
  const transport = nodemailer.createTransport({
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    secure: config.SMTP_PORT === 465,
    auth: config.SMTP_USER ? { user: config.SMTP_USER, pass: config.SMTP_PASS ?? '' } : undefined,
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 10_000,
  });
  return async (email) => {
    await transport.sendMail({
      from: config.MAIL_FROM,
      to: email.to,
      replyTo: { name: email.replyTo.name, address: email.replyTo.email },
      subject: email.subject,
      text: email.text,
      html: email.html,
    });
  };
}

/** Brevo transactional email API: https://developers.brevo.com/reference/sendtransacemail */
function brevo(config: Config): SendEmail {
  return async (email) => {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': config.BREVO_API_KEY!, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        sender: parseSender(config.MAIL_FROM),
        to: email.to.map((address) => ({ email: address })),
        replyTo: email.replyTo,
        subject: email.subject,
        textContent: email.text,
        htmlContent: email.html,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Brevo responded ${res.status}: ${(await res.text()).slice(0, 300)}`);
  };
}

export const createSender = (config: Config): SendEmail =>
  config.EMAIL_PROVIDER === 'brevo' ? brevo(config) : smtp(config);
