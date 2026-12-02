import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from './mocks/server';
import { renderApp } from './render';

describe('book a demo', () => {
  it('sends name, email and phone to the contact service, showing errors and then success', async () => {
    const received: unknown[] = [];
    let fail = true;
    server.use(
      http.post(`${window.location.origin}/contact`, async ({ request }) => {
        received.push(await request.json());
        if (fail) return HttpResponse.json({ message: 'Mail is down.' }, { status: 502 });
        return HttpResponse.json({ ok: true });
      }),
    );
    const { user } = renderApp('/');
    await user.click((await screen.findAllByRole('button', { name: 'Book a demo' }))[0]!);
    const dialog = screen.getByRole('dialog', { name: 'Book a demo' });
    await user.type(within(dialog).getByRole('textbox', { name: /Full name/ }), 'Asha Rao');
    await user.type(within(dialog).getByRole('textbox', { name: /Email/ }), 'asha@acme.example');
    await user.type(within(dialog).getByRole('textbox', { name: /Phone/ }), '+91 98765 43210');

    await user.click(within(dialog).getByRole('button', { name: 'Send request' }));
    expect(await within(dialog).findByText('Mail is down.')).toBeInTheDocument();

    fail = false;
    await user.click(within(dialog).getByRole('button', { name: 'Send request' }));
    expect(await within(dialog).findByText(/received your details/)).toBeInTheDocument();
    expect(received.at(-1)).toEqual({
      fullName: 'Asha Rao',
      email: 'asha@acme.example',
      phone: '+91 98765 43210',
      website: '',
    });
  });
});
