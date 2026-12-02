import { useLayoutEffect, useRef, type Ref } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SoundToggle } from '@/src/shared/components/SoundToggle';
import { hudLinks } from '../models/nav-items';
import { MiniNikoMark } from './MiniNikoMark';

function HudLinks({ active = [] }: { active?: readonly string[] }) {
  return (
    <div className="hud-links">
      {hudLinks.map(({ id, label }) => (
        <a
          key={id}
          className="chip pixel-notch"
          href={`#${id}`}
          aria-current={active.includes(id) ? 'location' : undefined}
        >
          {label}
        </a>
      ))}
    </div>
  );
}

function ContactLink() {
  return (
    <a className="chip chip-cta pixel-notch" href="#contact">
      Let&apos;s work ↘
    </a>
  );
}

export function HeroHud({ elementRef }: { elementRef: Ref<HTMLElement> }) {
  return (
    <nav ref={elementRef} className="hud-hero" aria-label="Primary navigation">
      <MiniNikoMark />
      <HudLinks />
      <ContactLink />
    </nav>
  );
}

export function PersistentHud({
  visible,
  active,
}: {
  visible: boolean;
  active: readonly string[];
}) {
  const navRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!visible || !nav) return;

    const root = document.documentElement;
    const publishHeight = () => {
      const height = nav.offsetHeight;
      root.style.setProperty(
        '--hud-h',
        height ? `calc(${height}px + var(--frame-gutter))` : '0px',
      );
    };
    const observer = new ResizeObserver(publishHeight);
    observer.observe(nav);
    publishHeight();
    return () => {
      observer.disconnect();
      root.style.removeProperty('--hud-h');
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          ref={navRef}
          className="hud-persistent"
          aria-label="Persistent primary navigation"
          initial={{ opacity: 0, x: -8, y: -8 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: 4, y: -8, transition: { duration: 0.1 } }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        >
          <MiniNikoMark />
          <HudLinks active={active} />
          <div className="hud-actions">
            <SoundToggle variant="hud" />
            <ContactLink />
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
