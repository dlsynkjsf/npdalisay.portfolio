import { useLayoutEffect, useRef } from 'react';
import { useReducedMotion } from '../viewModels/motion';

/** Stagger slots: later boot items share the last delay so a busy screen still opens quickly. */
const MAX_STAGGER = 5;
/** Longest boot sequence (delay plus animation), after which a screen drops its boot state. */
const BOOT_MS = 1100;

/**
 * Screen boot-ins: each `.screen` waits as `data-boot="pending"` until it scrolls into view, then
 * plays `data-boot="on"` once and settles to `"done"` so the items' own animations take over again.
 * Items opt in with `data-boot-item` and are staggered in DOM order through `--boot-i`.
 * Nothing is marked under reduced motion, so content never depends on this script to show.
 */
export function useScreenBoot() {
  const reduced = useReducedMotion();
  const seen = useRef(new WeakSet<Element>());
  useLayoutEffect(() => {
    const screens = [
      ...document.querySelectorAll<HTMLElement>('main .screen'),
    ].filter((screen) => !seen.current.has(screen));
    const timers = new Set<number>();
    if (!reduced) {
      for (const screen of screens) {
        screen.dataset.boot = 'pending';
        screen
          .querySelectorAll<HTMLElement>('[data-boot-item]')
          .forEach((item, i) =>
            item.style.setProperty(
              '--boot-i',
              String(Math.min(i, MAX_STAGGER)),
            ),
          );
      }
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const screen = entry.target as HTMLElement;
          observer.unobserve(screen);
          seen.current.add(screen);
          if (reduced) continue;
          screen.dataset.boot = 'on';
          const timer = window.setTimeout(() => {
            screen.dataset.boot = 'done';
            timers.delete(timer);
          }, BOOT_MS);
          timers.add(timer);
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    screens.forEach((screen) => observer.observe(screen));
    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
      for (const screen of screens) delete screen.dataset.boot;
    };
  }, [reduced]);
}
