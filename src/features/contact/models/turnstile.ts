declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme: 'light';
          action: string;
          callback: (token: string) => void;
          'expired-callback': () => void;
          'error-callback': () => void;
        },
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

export type TurnstileApi = NonNullable<Window['turnstile']>;

export const TURNSTILE_TEST_SITE_KEY = '1x00000000000000000000AA';
export const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

export function resolveSiteKey(configured: string | undefined, isDev: boolean): string {
  return configured || (isDev ? TURNSTILE_TEST_SITE_KEY : '');
}

export function loadTurnstile(
  doc: Document,
  win: { turnstile?: TurnstileApi },
): Promise<TurnstileApi> {
  if (win.turnstile) return Promise.resolve(win.turnstile);

  const existing = doc.querySelector<HTMLScriptElement>('script[data-turnstile-script]');
  const script = existing ?? doc.createElement('script');

  return new Promise((resolve, reject) => {
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    const fail = () => reject(new Error('Turnstile could not be loaded'));

    script.addEventListener('load', () => {
      listeners.abort();
      if (win.turnstile) resolve(win.turnstile);
      else fail();
    }, options);
    script.addEventListener('error', () => {
      listeners.abort();
      fail();
    }, options);

    if (!existing) {
      script.src = TURNSTILE_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      script.dataset.turnstileScript = 'true';
      doc.head.append(script);
    }
  });
}
