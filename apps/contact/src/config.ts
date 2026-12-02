import { z } from 'zod';

const list = (v: string) =>
  v
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
/** `FOO=` (empty) is the same as unset. */
const blankAsUnset = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (typeof v === 'string' && v.trim() === '' ? undefined : v), schema);
const text = blankAsUnset(z.string().trim().min(1).optional());

const Env = z
  .object({
    EMAIL_PROVIDER: blankAsUnset(z.enum(['smtp', 'brevo']).default('smtp')),
    NOTIFY_EMAILS: z.string().transform(list).pipe(z.array(z.email()).min(1)),
    MAIL_FROM: z.string().trim().min(3),
    ALLOWED_ORIGINS: z.string().default('').transform(list),
    SMTP_HOST: text,
    SMTP_PORT: blankAsUnset(z.coerce.number().int().positive().default(587)),
    SMTP_USER: text,
    SMTP_PASS: text,
    BREVO_API_KEY: text,
  })
  .superRefine((c, ctx) => {
    const need = (key: 'SMTP_HOST' | 'BREVO_API_KEY') => {
      if (!c[key])
        ctx.addIssue({ code: 'custom', path: [key], message: `Required when EMAIL_PROVIDER=${c.EMAIL_PROVIDER}` });
    };
    need(c.EMAIL_PROVIDER === 'brevo' ? 'BREVO_API_KEY' : 'SMTP_HOST');
  });

export type Config = z.infer<typeof Env>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = Env.safeParse(env);
  if (!parsed.success) throw new Error(`Invalid environment configuration:\n${z.prettifyError(parsed.error)}`);
  return parsed.data;
}
