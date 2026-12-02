import { z } from 'zod';
import type { Config } from './config';
import type { Email, SendEmail } from './providers';

/** No control characters: values end up in an email subject and headers. */
const singleLine = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((v) => !/\p{Cc}/u.test(v), 'Must be a single line');

const DemoRequest = z.object({
  fullName: singleLine(100).pipe(z.string().min(2, 'Enter your full name')),
  email: singleLine(200).pipe(z.email('Enter a valid email address')),
  phone: singleLine(30).pipe(z.string().regex(/^\+?[0-9 ()./-]{7,}$/, 'Enter a valid phone number')),
  /** Honeypot: hidden in the form, so only bots fill it. */
  website: z.string().max(200).optional(),
});
type DemoRequest = z.infer<typeof DemoRequest>;

export interface HttpRequest {
  method: string;
  path: string;
  origin?: string;
  body?: string;
}
export interface HttpResponse {
  status: number;
  headers: Record<string, string>;
  body: string;
}

const escapeHtml = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function buildEmail(to: string[], r: DemoRequest): Email {
  const rows: Array<[string, string]> = [
    ['Full name', r.fullName],
    ['Email', r.email],
    ['Phone', r.phone],
    ['Received', new Date().toISOString()],
  ];
  return {
    to,
    replyTo: { name: r.fullName, email: r.email },
    subject: `New demo request: ${r.fullName}`,
    text: `A visitor asked to book a Carbon Glint demo.\n\n${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n`,
    html: `<p>A visitor asked to book a Carbon Glint demo.</p><table cellpadding="6">${rows
      .map(([k, v]) => `<tr><td><strong>${k}</strong></td><td>${escapeHtml(v)}</td></tr>`)
      .join('')}</table>`,
  };
}

export function createApp(config: Config, send: SendEmail) {
  return async function handle(req: HttpRequest): Promise<HttpResponse> {
    const any = config.ALLOWED_ORIGINS.includes('*');
    const allowed = any || (req.origin !== undefined && config.ALLOWED_ORIGINS.includes(req.origin));
    const cors: Record<string, string> = allowed
      ? {
          'access-control-allow-origin': any ? '*' : req.origin!,
          'access-control-allow-methods': 'POST, OPTIONS',
          'access-control-allow-headers': 'content-type',
          vary: 'origin',
        }
      : {};
    const reply = (status: number, body?: object): HttpResponse => ({
      status,
      headers: { ...cors, 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : '',
    });

    if (req.method === 'OPTIONS') return reply(204);
    if (req.method === 'GET' && req.path.endsWith('/health')) return reply(200, { status: 'ok' });
    if (req.method !== 'POST') return reply(405, { message: 'Method not allowed' });
    // Browsers always send Origin on cross-site posts; refuse other websites.
    if (req.origin && !allowed) return reply(403, { message: 'Origin not allowed' });
    if ((req.body?.length ?? 0) > 5_000) return reply(413, { message: 'Request too large' });

    let json: unknown;
    try {
      json = JSON.parse(req.body ?? '');
    } catch {
      return reply(400, { message: 'Invalid JSON' });
    }
    const parsed = DemoRequest.safeParse(json);
    if (!parsed.success) return reply(422, { message: parsed.error.issues[0]?.message ?? 'Invalid request' });
    if (parsed.data.website) return reply(200, { ok: true });

    try {
      await send(buildEmail(config.NOTIFY_EMAILS, parsed.data));
    } catch (err) {
      // Log the provider error for CloudWatch; never the visitor's details.
      console.error('Sending demo request failed:', err instanceof Error ? err.message : err);
      return reply(502, { message: "We couldn't send your request. Please try again in a few minutes." });
    }
    return reply(200, { ok: true });
  };
}
