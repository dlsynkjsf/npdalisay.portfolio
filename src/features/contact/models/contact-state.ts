export type ContactStatus = 'idle' | 'sending' | 'success' | 'error';
export type ContactState = { status: ContactStatus; feedback: string };
export type ContactEvent = {
  type: 'turnstile-unavailable' | 'missing-token' | 'submit' | 'sent' | 'failed';
};

export const CONTACT_FEEDBACK = {
  turnstileUnavailable: 'The anti-spam check could not load. Please email me directly instead.',
  missingToken: 'Please complete the anti-spam check, then try again.',
  sending: 'Sending your message…',
  sent: 'Message sent. I’ll get back to you soon!',
  failed: 'The message could not be sent right now. Please email me directly instead.',
} as const;

export const initialContactState: ContactState = { status: 'idle', feedback: '' };

const contactStates = {
  'turnstile-unavailable': { status: 'error', feedback: CONTACT_FEEDBACK.turnstileUnavailable },
  'missing-token': { status: 'error', feedback: CONTACT_FEEDBACK.missingToken },
  submit: { status: 'sending', feedback: CONTACT_FEEDBACK.sending },
  sent: { status: 'success', feedback: CONTACT_FEEDBACK.sent },
  failed: { status: 'error', feedback: CONTACT_FEEDBACK.failed },
} satisfies Record<ContactEvent['type'], ContactState>;

export function contactReducer(_state: ContactState, event: ContactEvent): ContactState {
  return contactStates[event.type];
}
