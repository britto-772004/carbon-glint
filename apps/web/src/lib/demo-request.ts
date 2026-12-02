/**
 * "Book a demo" goes to the separate email service (apps/contact), not the Carbon Glint API, so it is not part of the
 * OpenAPI spec or the generated SDK.
 */
export interface DemoRequest {
  fullName: string;
  email: string;
  phone: string;
  /** Honeypot field; real visitors leave it empty. */
  website: string;
}

const FALLBACK = 'We couldn’t send your request. Please try again in a few minutes.';

export async function sendDemoRequest(body: DemoRequest): Promise<void> {
  const url = import.meta.env.VITE_CONTACT_URL || `${window.location.origin}/contact`;
  // eslint-disable-next-line no-restricted-globals -- separate service without an SDK
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => null);
  const data = (await res?.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
  if (!res?.ok || !data?.ok) throw new Error(data?.message ?? FALLBACK);
}
