export type ContactStatus = 'idle' | 'sending' | 'success' | 'error';
export type ContactState = { status: ContactStatus; feedback: string };
export type ContactEvent = { type: 'missing-token' | 'submit' | 'sent' | 'failed' };

export const CONTACT_FEEDBACK = {
  missingToken: 'Please complete the anti-spam check, then try again.',
  sending: 'Sending your message…',
  sent: 'Message sent. I’ll get back to you soon!',
  failed: 'The message could not be sent right now. Please email me directly instead.',
} as const;

export const initialContactState: ContactState = { status: 'idle', feedback: '' };

const contactStates = {
  'missing-token': { status: 'error', feedback: CONTACT_FEEDBACK.missingToken },
  submit: { status: 'sending', feedback: CONTACT_FEEDBACK.sending },
  sent: { status: 'success', feedback: CONTACT_FEEDBACK.sent },
  failed: { status: 'error', feedback: CONTACT_FEEDBACK.failed },
} satisfies Record<ContactEvent['type'], ContactState>;

export function contactReducer(_state: ContactState, event: ContactEvent): ContactState {
  return contactStates[event.type];
}
