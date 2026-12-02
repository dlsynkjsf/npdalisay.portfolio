import { type SubmitEventHandler, useEffect, useReducer, useRef, useState } from 'react';
import { useSound } from '@/src/shared/viewModels/sound';
import { buildContactPayload, sendContactMessage } from '../models/contact-api';
import { contactReducer, initialContactState } from '../models/contact-state';
import { loadTurnstile, resolveSiteKey } from '../models/turnstile';

export function useContactFormViewModel() {
  const [{ status, feedback }, dispatch] = useReducer(contactReducer, initialContactState);
  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetId = useRef<string | undefined>(undefined);
  const { play } = useSound();
  const siteKey = resolveSiteKey(import.meta.env.VITE_TURNSTILE_SITE_KEY, import.meta.env.DEV);

  useEffect(() => {
    if (!siteKey) return;

    let active = true;
    void loadTurnstile(document, window).then((turnstile) => {
      const container = turnstileContainerRef.current;
      if (!active || !container || turnstileWidgetId.current) return;

      turnstileWidgetId.current = turnstile.render(container, {
        sitekey: siteKey,
        theme: 'light',
        action: 'contact',
        callback: setTurnstileToken,
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    }, () => {
      // A failed script load leaves the form without a token.
    });

    return () => {
      active = false;
    };
  }, [siteKey]);

  function resetTurnstile() {
    window.turnstile?.reset(turnstileWidgetId.current);
    setTurnstileToken('');
  }

  const submit: SubmitEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    if (!turnstileToken) {
      dispatch({ type: 'missing-token' });
      play('error');
      return;
    }

    dispatch({ type: 'submit' });

    try {
      await sendContactMessage(buildContactPayload(formData, turnstileToken));
      form.reset();
      resetTurnstile();
      dispatch({ type: 'sent' });
      play('sent');
    } catch {
      dispatch({ type: 'failed' });
      play('error');
      resetTurnstile();
    }
  };

  return { status, feedback, siteKey, turnstileContainerRef, submit };
}
