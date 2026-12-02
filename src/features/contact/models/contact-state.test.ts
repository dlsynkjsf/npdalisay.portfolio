import { expect, test } from 'vitest';
import { contactReducer, initialContactState, type ContactEvent } from './contact-state';

test('contact starts idle with empty feedback', () => {
  expect(initialContactState).toEqual({ status: 'idle', feedback: '' });
});

test.each([
  ['turnstile-unavailable', 'error', 'The anti-spam check could not load. Please email me directly instead.'],
  ['missing-token', 'error', 'Please complete the anti-spam check, then try again.'],
  ['submit', 'sending', 'Sending your message…'],
  ['sent', 'success', 'Message sent. I’ll get back to you soon!'],
  ['failed', 'error', 'The message could not be sent right now. Please email me directly instead.'],
] as const satisfies readonly [ContactEvent['type'], string, string][])(
  '%s sets the expected status and feedback',
  (type, status, feedback) => {
    expect(contactReducer(initialContactState, { type })).toEqual({ status, feedback });
  },
);
