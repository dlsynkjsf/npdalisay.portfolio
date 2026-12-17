import { useEffect, useState } from 'react';
import { useReducedMotion } from '../viewModels/motion';

const TICK_MS = 16;
/** Typing never takes much longer than this many ticks (about 0.6s): long lines reveal several characters a tick. */
const MAX_TICKS = 36;

function Typing({ text, delay }: { text: string; delay: number }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const step = Math.max(1, Math.ceil(text.length / MAX_TICKS));
    let interval = 0;
    function stop() {
      window.clearInterval(interval);
      window.removeEventListener('pointerdown', skip);
    }
    // Any click or tap while typing shows the whole line at once.
    function skip() {
      stop();
      setShown(text.length);
    }
    const start = window.setTimeout(() => {
      interval = window.setInterval(
        () =>
          setShown((value) => {
            const next = Math.min(text.length, value + step);
            if (next >= text.length) stop();
            return next;
          }),
        TICK_MS,
      );
    }, delay);
    window.addEventListener('pointerdown', skip);
    return () => {
      window.clearTimeout(start);
      stop();
    };
  }, [text, delay]);

  const done = shown >= text.length;
  return (
    <span aria-hidden="true">
      {text.slice(0, shown)}
      {!done && (
        <>
          <span className="type-caret" />
          <span className="type-rest">{text.slice(shown)}</span>
        </>
      )}
    </span>
  );
}

/**
 * Typewriter text that restarts whenever `text` changes or `play` turns on. The untyped rest keeps
 * its space, so the box never resizes. Screen readers get the whole text at once; reduced motion
 * and `play={false}` show it immediately.
 */
export function TypeText({
  text,
  play = true,
  delay = 0,
}: {
  text: string;
  play?: boolean;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <>
      {play && !reduced ? (
        <Typing key={text} text={text} delay={delay} />
      ) : (
        <span aria-hidden="true">{text}</span>
      )}
      <span className="sr-only">{text}</span>
    </>
  );
}
