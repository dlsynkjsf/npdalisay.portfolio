import { useEffect } from 'react';
import type { WorldSession } from '../viewModels/world-session';

export function useGameControls(
  enabled: boolean,
  session: WorldSession,
  press: () => void,
  exit: () => void,
) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.code === 'Escape') {
        exit();
        return;
      }
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      const duckButton =
        event.target instanceof Element && event.target.closest('.duck');
      if (
        event.code === 'ArrowDown' ||
        event.code === 'KeyS' ||
        (event.code === 'Enter' && duckButton)
      ) {
        event.preventDefault();
        session.duck(event.code, true);
      } else if (
        event.code === 'Space' ||
        event.code === 'ArrowUp' ||
        event.code === 'KeyW'
      ) {
        event.preventDefault();
        if (!event.repeat) press();
      }
    };
    const onKeyUp = (event: KeyboardEvent) => session.duck(event.code, false);

    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', session.releaseInputs);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', session.releaseInputs);
      session.releaseInputs();
    };
  }, [enabled, session, press, exit]);
}
