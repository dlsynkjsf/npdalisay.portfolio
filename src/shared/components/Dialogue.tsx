import { useEffect, useState } from 'react';
import { useReducedMotion } from '../hooks/useMediaQuery';

/** Types the line out one character per frame; remounted per line so it always starts from zero. */
function TypedLine({ text }: { text: string }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const id = window.setInterval(
      () =>
        setShown((value) => {
          if (value + 1 >= text.length) window.clearInterval(id);
          return Math.min(text.length, value + 1);
        }),
      16,
    );
    return () => window.clearInterval(id);
  }, [text]);

  return (
    <>
      <span aria-hidden="true">
        {text.slice(0, shown)}
        <span className="dlg-rest">{text.slice(shown)}</span>
      </span>
      <span
        className={`dlg-arrow ${shown >= text.length ? 'on' : ''}`}
        aria-hidden="true"
      >
        ▼
      </span>
    </>
  );
}

/** Game dialogue box. Screen readers get the whole line at once; reduced motion shows it instantly. */
export function Dialogue({ speaker, text }: { speaker: string; text: string }) {
  const reduced = useReducedMotion();
  return (
    <div className="dialogue">
      <span className="dlg-name">{speaker}</span>
      <div className="dlg-box">
        <div className="dlg-inner">
          <p className="dlg-text">
            {reduced ? (
              <span aria-hidden="true">{text}</span>
            ) : (
              <TypedLine key={text} text={text} />
            )}
            <span className="sr-only">{text}</span>
          </p>
          {reduced && (
            <span className="dlg-arrow on" aria-hidden="true">
              ▼
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
