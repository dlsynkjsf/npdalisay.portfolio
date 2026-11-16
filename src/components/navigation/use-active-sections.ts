import { useEffect, useState } from 'react';

/**
 * Returns the section ids crossing a reading line ~38% down the viewport.
 * Nested matches collapse to the innermost section (Skills wins over About),
 * and side-by-side columns can both be current (Experience and Projects on desktop).
 */
export function useActiveSections(ids: readonly string[]) {
  const [active, setActive] = useState<string[]>([]);
  const key = ids.join('|');

  useEffect(() => {
    const sectionIds = key.split('|');
    let frame = 0;

    const measure = () => {
      frame = 0;
      const line = window.innerHeight * 0.38;
      const hits = sectionIds
        .map((id) => document.getElementById(id))
        .filter((element): element is HTMLElement => {
          if (!element) return false;
          const rect = element.getBoundingClientRect();
          return rect.top <= line && rect.bottom > line;
        });
      const innermost = hits
        .filter((element) => !hits.some((other) => other !== element && element.contains(other)))
        .map((element) => element.id);

      setActive((previous) => (previous.join('|') === innermost.join('|') ? previous : innermost));
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [key]);

  return active;
}
