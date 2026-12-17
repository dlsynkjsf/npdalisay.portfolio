import type { SubmitEventHandler } from 'react';
import { useTurnstileWidget } from './useTurnstileWidget';
import { useContactFormViewModel } from '../viewModels/useContactFormViewModel';

type FieldProps = {
  id: string;
  name: string;
  label: string;
  type?: 'text' | 'email';
  autoComplete?: string;
  minLength?: number;
  maxLength: number;
  textarea?: boolean;
};

/** Labelled input with a blinking pixel caret while it is empty (`placeholder=" "` drives :placeholder-shown). */
function Field({
  id,
  name,
  label,
  type = 'text',
  autoComplete = 'off',
  minLength,
  maxLength,
  textarea,
}: FieldProps) {
  const shared = {
    id,
    name,
    minLength,
    maxLength,
    required: true,
    placeholder: ' ',
  };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        {textarea ? (
          <textarea {...shared} rows={3} />
        ) : (
          <input {...shared} type={type} autoComplete={autoComplete} />
        )}
        <span className="caret" aria-hidden="true" />
      </div>
    </div>
  );
}

export function ContactForm() {
  const { status, feedback, siteKey, onUnavailable, submit } =
    useContactFormViewModel();
  const { containerRef, ready, token, reset } = useTurnstileWidget(
    siteKey,
    onUnavailable,
  );
  const sending = status === 'sending';
  const sent = status === 'success';

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (!ready || sending) return;
    const form = event.currentTarget;
    const result = await submit(new FormData(form), token);
    if (result === 'sent') form.reset();
    if (result) reset();
  };

  return (
    <form className="msg-form" onSubmit={handleSubmit}>
      <div className="two-up">
        <Field
          id="contact-name"
          name="name"
          label="Name"
          autoComplete="name"
          minLength={2}
          maxLength={80}
        />
        <Field
          id="contact-email"
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          maxLength={254}
        />
      </div>
      <Field
        id="contact-subject"
        name="subject"
        label="Subject"
        minLength={3}
        maxLength={120}
      />
      <Field
        id="contact-message"
        name="message"
        label="Message"
        minLength={20}
        maxLength={3000}
        textarea
      />

      <label className="honeypot" aria-hidden="true">
        Company website
        <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
      </label>

      {siteKey ? (
        <div className="save-turnstile-wrap">
          <div ref={containerRef} className="save-turnstile-widget" />
        </div>
      ) : (
        <p className="form-note">
          Add the Turnstile site key in Vercel before enabling this form.
        </p>
      )}

      <button
        type="submit"
        className="btn primary big"
        disabled={sending || !siteKey || !ready}
      >
        {sending ? '▶ SAVING…' : sent ? '✓ SAVED' : '▶ SAVE & SEND'}
      </button>
      <p
        className="form-note save-feedback"
        data-status={status}
        aria-live="polite"
      >
        {feedback}
      </p>
    </form>
  );
}
