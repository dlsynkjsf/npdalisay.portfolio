import { useEffect, useRef, useState } from 'react';
import { loadTurnstile } from './turnstile-loader';

export function useTurnstileWidget(siteKey: string, onUnavailable: () => void) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!siteKey) return;

    const loading = new AbortController();
    void loadTurnstile(document, window, loading.signal)
      .then((turnstile) => {
        const container = containerRef.current;
        if (loading.signal.aborted || !container || widgetId.current) return;

        widgetId.current = turnstile.render(container, {
          sitekey: siteKey,
          theme: 'light',
          action: 'contact',
          callback: setToken,
          'expired-callback': () => setToken(''),
          'error-callback': () => setToken(''),
        });
        setReady(true);
      })
      .catch((error: unknown) => {
        if (loading.signal.aborted) return;
        onUnavailable();
        console.warn(
          'Turnstile initialization failed',
          error instanceof Error ? error.name : 'unknown error',
        );
      });

    return () => loading.abort();
  }, [siteKey, onUnavailable]);

  function reset() {
    window.turnstile?.reset(widgetId.current);
    setToken('');
  }

  return { ready, token, containerRef, reset };
}
