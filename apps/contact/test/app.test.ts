import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app';
import { loadConfig } from '../src/config';
import { createSender, parseSender, type Email } from '../src/providers';

const env = {
  EMAIL_PROVIDER: 'brevo',
  BREVO_API_KEY: 'test-key',
  NOTIFY_EMAILS: 'a@example.com, b@example.com',
  MAIL_FROM: 'Carbon Glint <no-reply@example.com>',
  ALLOWED_ORIGINS: 'https://app.example.com',
};
const valid = { fullName: 'Asha Rao', email: 'asha@acme.example', phone: '+91 98765 43210' };
const setup = () => {
  const send = vi.fn<(e: Email) => Promise<void>>(async () => {});
  const app = createApp(loadConfig(env), send);
  const post = (body: unknown, origin = 'https://app.example.com') =>
    app({ method: 'POST', path: '/', origin, body: JSON.stringify(body) });
  return { app, send, post };
};

afterEach(() => vi.unstubAllGlobals());

describe('demo request service', () => {
  it('emails every configured recipient, with the visitor as reply-to', async () => {
    const { post, send } = setup();
    const res = await post(valid);
    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe('https://app.example.com');
    expect(send.mock.calls[0]![0]).toMatchObject({
      to: ['a@example.com', 'b@example.com'],
      replyTo: { email: 'asha@acme.example' },
    });
    expect(send.mock.calls[0]![0].text).toContain('+91 98765 43210');
  });

  it('rejects bad input, header injection and unknown origins without sending', async () => {
    const { post, send } = setup();
    expect((await post({ ...valid, email: 'nope' })).status).toBe(422);
    expect((await post({ ...valid, phone: '12' })).status).toBe(422);
    expect((await post({ ...valid, fullName: 'x\r\nBcc: evil@example.com' })).status).toBe(422);
    expect((await post(valid, 'https://evil.example')).status).toBe(403);
    expect(send).not.toHaveBeenCalled();
  });

  it('silently drops bots that fill the hidden field, and escapes HTML', async () => {
    const { post, send } = setup();
    expect((await post({ ...valid, website: 'spam' })).status).toBe(200);
    expect(send).not.toHaveBeenCalled();
    await post({ ...valid, fullName: '<b>Asha</b>' });
    expect(send.mock.calls[0]![0].html).toContain('&lt;b&gt;Asha');
  });

  it('answers preflight, and reports a provider failure as 502', async () => {
    const { app, post, send } = setup();
    expect((await app({ method: 'OPTIONS', path: '/', origin: 'https://app.example.com' })).status).toBe(204);
    vi.spyOn(console, 'error').mockImplementation(() => {});
    send.mockRejectedValueOnce(new Error('boom'));
    expect((await post(valid)).status).toBe(502);
  });

  it('calls Brevo with the API key', async () => {
    const fetchMock = vi.fn(async () => new Response('{}', { status: 201 }));
    vi.stubGlobal('fetch', fetchMock);
    const app = createApp(loadConfig(env), createSender(loadConfig(env)));
    await app({ method: 'POST', path: '/', body: JSON.stringify(valid) });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.brevo.com/v3/smtp/email');
    expect((init.headers as Record<string, string>)['api-key']).toBe('test-key');
    expect(JSON.parse(init.body as string).sender).toEqual({ name: 'Carbon Glint', email: 'no-reply@example.com' });
  });

  it('requires the credentials of the chosen provider', () => {
    expect(() => loadConfig({ ...env, BREVO_API_KEY: '' })).toThrow(/BREVO_API_KEY/);
    expect(() => loadConfig({ ...env, EMAIL_PROVIDER: 'smtp' })).toThrow(/SMTP_HOST/);
    expect(parseSender('no-reply@example.com')).toEqual({ email: 'no-reply@example.com' });
  });
});
