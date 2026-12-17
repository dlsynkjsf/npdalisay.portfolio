import { expect, test, vi } from 'vitest';
import { buildContactPayload, sendContactMessage } from './contact-api';

const payload = {
  name: 'Example Name',
  email: 'example@example.com',
  subject: 'Example subject',
  message: 'A sample message for testing.',
  companyWebsite: 'https://example.com',
  turnstileToken: 'test-token',
};

test('payload has exactly the six server fields', () => {
  const form = new FormData();
  form.set('name', payload.name);
  form.set('email', payload.email);
  form.set('subject', payload.subject);
  form.set('message', payload.message);
  form.set('companyWebsite', payload.companyWebsite);
  form.set('cf-turnstile-response', 'separate-widget-field');

  expect(buildContactPayload(form, 'test-token')).toEqual(payload);
});

test('missing honeypot becomes an empty string', () => {
  expect(buildContactPayload(new FormData(), 'test-token').companyWebsite).toBe('');
});

test('posts JSON to /api/contact', async () => {
  const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}'));

  await sendContactMessage(payload, fetchImpl);

  expect(fetchImpl).toHaveBeenCalledExactlyOnceWith('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
});

test('throws on 429', async () => {
  const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 429 }));
  await expect(sendContactMessage(payload, fetchImpl)).rejects.toThrow('Message could not be sent');
});

test('resolves on 200', async () => {
  const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status: 200 }));
  await expect(sendContactMessage(payload, fetchImpl)).resolves.toBeUndefined();
});
