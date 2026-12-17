import { useEffect, useState } from 'react';

/** The bar appears once the title screen is mostly scrolled away, or as soon as a content section is current. */
export function useHudVisibility(active: readonly string[]): boolean {
  const [pastTitle, setPastTitle] = useState(false);

  useEffect(() => {
    const top = document.getElementById('top');
    if (!top) return;
    const observer = new IntersectionObserver(
      ([entry]) => setPastTitle(entry.intersectionRatio < 0.12),
      {
        threshold: [0, 0.06, 0.12, 0.2, 1],
      },
    );
    observer.observe(top);
    return () => observer.disconnect();
  }, []);

  return pastTitle || active.some((id) => id !== 'top');
}
