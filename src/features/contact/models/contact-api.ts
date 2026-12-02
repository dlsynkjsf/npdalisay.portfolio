export type ContactPayload = {
  name: string;
  email: string;
  subject: string;
  message: string;
  companyWebsite: string;
  turnstileToken: string;
};

export function buildContactPayload(form: FormData, token: string): ContactPayload {
  function readField(name: string): string {
    // The contact payload explicitly stringifies each FormData value.
    // oxlint-disable-next-line typescript/no-base-to-string
    return String(form.get(name) ?? '');
  }

  return {
    name: readField('name'),
    email: readField('email'),
    subject: readField('subject'),
    message: readField('message'),
    companyWebsite: readField('companyWebsite'),
    turnstileToken: token,
  };
}

export async function sendContactMessage(
  payload: ContactPayload,
  fetchImpl = fetch,
): Promise<void> {
  const response = await fetchImpl('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) throw new Error('Message could not be sent');
}
