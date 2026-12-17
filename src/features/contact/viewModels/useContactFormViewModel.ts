import { useCallback, useReducer } from 'react';
import { useSound } from '@/src/shared/viewModels/sound';
import { buildContactPayload, sendContactMessage } from '../models/contact-api';
import { contactReducer, initialContactState } from '../models/contact-state';
import { resolveSiteKey } from '../models/turnstile';

export function useContactFormViewModel() {
  const [{ status, feedback }, dispatch] = useReducer(
    contactReducer,
    initialContactState,
  );
  const { play } = useSound();
  const siteKey = resolveSiteKey(
    import.meta.env.VITE_TURNSTILE_SITE_KEY,
    import.meta.env.DEV,
  );

  const onUnavailable = useCallback(
    () => dispatch({ type: 'turnstile-unavailable' }),
    [],
  );

  async function submit(formData: FormData, turnstileToken: string) {
    if (!turnstileToken) {
      dispatch({ type: 'missing-token' });
      play('error');
      return;
    }

    dispatch({ type: 'submit' });

    try {
      await sendContactMessage(buildContactPayload(formData, turnstileToken));
      dispatch({ type: 'sent' });
      play('sent');
      return 'sent' as const;
    } catch {
      dispatch({ type: 'failed' });
      play('error');
      return 'failed' as const;
    }
  }

  return { status, feedback, siteKey, onUnavailable, submit };
}
