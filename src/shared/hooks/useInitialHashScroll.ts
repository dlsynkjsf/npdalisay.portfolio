import { useEffect } from 'react';

/**
 * The browser tries the URL's #fragment before React has rendered the sections, so deep links
 * land at the top. Once mounted, jump to the target, and again after web fonts settle the layout
 * unless the visitor has scrolled since.
 */
export function useInitialHashScroll() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    let landed = -1;
    const land = () => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
      landed = window.scrollY;
    };
    const frame = requestAnimationFrame(land);
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled && window.scrollY === landed) land();
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, []);
}
