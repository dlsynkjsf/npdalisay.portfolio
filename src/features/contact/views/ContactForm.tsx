import { Check, LoaderCircle, Send } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useContactFormViewModel } from '../viewModels/useContactFormViewModel';

export function ContactForm() {
  const { status, feedback, siteKey, turnstileReady, turnstileContainerRef, submit } =
    useContactFormViewModel();
  const sending = status === 'sending';
  const sent = status === 'success';
  const SubmitIcon = sending ? LoaderCircle : sent ? Check : Send;

  return (
    <form className="save-form" onSubmit={submit}>
      <div className="save-field-row">
        <label htmlFor="contact-name">
          <span>Name</span>
          <Input id="contact-name" name="name" autoComplete="name" minLength={2} maxLength={80} required />
        </label>
        <label htmlFor="contact-email">
          <span>Email</span>
          <Input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required />
        </label>
      </div>

      <label htmlFor="contact-subject">
        <span>Subject</span>
        <Input id="contact-subject" name="subject" minLength={3} maxLength={120} required />
      </label>

      <label htmlFor="contact-message">
        <span>Message</span>
        <Textarea id="contact-message" name="message" minLength={20} maxLength={3000} rows={7} required />
      </label>

      <label className="honeypot" aria-hidden="true">
        Company website
        <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
      </label>

      {siteKey ? (
        <div className="save-turnstile-wrap">
          <div ref={turnstileContainerRef} className="save-turnstile-widget" />
        </div>
      ) : (
        <p className="save-config-note">
          Add the Turnstile site key in Vercel before enabling this form.
        </p>
      )}

      <div className="save-submit-row">
        <p className="save-feedback" data-status={status} aria-live="polite">
          {feedback}
        </p>
        <button
          className="arcade-button save-submit"
          type="submit"
          disabled={sending || !siteKey || !turnstileReady}
        >
          <SubmitIcon aria-hidden="true" />
          {sending ? 'Sending' : sent ? 'Sent' : 'Send message'}
        </button>
      </div>
    </form>
  );
}
