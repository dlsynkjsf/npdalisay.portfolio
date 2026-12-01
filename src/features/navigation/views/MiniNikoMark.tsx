import { useEffect, useRef, useState } from 'react';
import { PixelSprite } from '@/src/shared/components/PixelSprite';
import { useInView } from '@/src/shared/hooks/useInView';
import { NIKO_PAL, nikoRows } from '@/src/shared/models/niko-sprite';

const idleRows = nikoRows('idle', false);
const blinkRows = nikoRows('idle', true);

export function MiniNikoMark() {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const inView = useInView(linkRef);
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    if (!inView) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let interval: number | undefined;
    let timeout: number | undefined;

    const stop = () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
      setBlink(false);
    };
    const sync = () => {
      stop();
      if (reducedMotion.matches || document.hidden) return;

      interval = window.setInterval(() => {
        setBlink(true);
        timeout = window.setTimeout(() => setBlink(false), 140);
      }, 3200);
    };

    sync();
    reducedMotion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      stop();
      reducedMotion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [inView]);

  return (
    <a
      ref={linkRef}
      className="hud-mark-link"
      href="#top"
      aria-label="Nikolas Dalisay, home"
    >
      <PixelSprite
        className="hud-mark"
        rows={blink ? blinkRows : idleRows}
        palette={NIKO_PAL}
        scale={2}
      />
    </a>
  );
}
