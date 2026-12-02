import { TURNSTILE_SCRIPT_SRC, type TurnstileApi } from '../models/turnstile';

/**
 * Loads the Turnstile script once and resolves with its API. Aborting `signal` detaches the
 * listeners and rejects. A tagged script that already failed to load rejects straight away.
 */
export function loadTurnstile(
  doc: Document,
  win: { turnstile?: TurnstileApi },
  signal?: AbortSignal,
): Promise<TurnstileApi> {
  if (win.turnstile) return Promise.resolve(win.turnstile);

  const existing = doc.querySelector<HTMLScriptElement>('script[data-turnstile-script]');
  const script = existing ?? doc.createElement('script');
  const fail = () => new Error('Turnstile could not be loaded');

  if (existing?.dataset.turnstileState === 'error') return Promise.reject(fail());

  return new Promise((resolve, reject) => {
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    signal?.addEventListener(
      'abort',
      () => {
        listeners.abort();
        reject(new DOMException('Turnstile load aborted', 'AbortError'));
      },
      { once: true },
    );

    script.addEventListener('load', () => {
      listeners.abort();
      script.dataset.turnstileState = 'loaded';
      if (win.turnstile) resolve(win.turnstile);
      else reject(fail());
    }, options);
    script.addEventListener('error', () => {
      listeners.abort();
      script.dataset.turnstileState = 'error';
      reject(fail());
    }, options);

    if (!existing) {
      script.src = TURNSTILE_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      script.dataset.turnstileScript = 'true';
      // Record the outcome independently of any caller's abortable listeners.
      script.addEventListener('load', () => { script.dataset.turnstileState = 'loaded'; }, { once: true });
      script.addEventListener('error', () => { script.dataset.turnstileState = 'error'; }, { once: true });
      doc.head.append(script);
    }
  });
}
