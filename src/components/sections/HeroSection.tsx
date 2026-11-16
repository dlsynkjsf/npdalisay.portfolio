import { type Ref, useEffect, useRef } from 'react';
import { ArrowDownRight, Download } from 'lucide-react';
import { motion, useReducedMotion, useSpring } from 'motion/react';
import { TopoLayer } from '@/src/components/background/TopoLayer';
import { HeroNavigation } from '@/src/components/navigation/SiteNavigation';
import { personal } from '@/lib/portfolio-data';

const SWING_LIMIT = 4;

/**
 * The ID card hangs from its lanyard like a pendulum: it is released on load,
 * a passing cursor pushes it, and a click or tap flicks it.
 */
function useBadgeSwing() {
  const reduceMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const swing = useSpring(reduceMotion ? 0 : 5, {
    stiffness: 38,
    damping: 3.4,
    mass: 1,
    restDelta: 0.002,
  });

  useEffect(() => {
    if (reduceMotion) {
      swing.jump(0);
      return;
    }

    const card = cardRef.current;
    let release = 0;
    const settle = (after: number) => {
      window.clearTimeout(release);
      release = window.setTimeout(() => swing.set(0), after);
    };

    const releaseFrame = requestAnimationFrame(() => swing.set(0));

    const handleBrush = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const push = Math.max(-1, Math.min(1, event.movementX / 22));
      if (Math.abs(push) < 0.05) return;
      const next = Math.max(-SWING_LIMIT, Math.min(SWING_LIMIT, swing.get() - push * 1.4));
      swing.set(next);
      settle(90);
    };

    const handleFlick = (event: MouseEvent) => {
      if (!card) return;
      const bounds = card.getBoundingClientRect();
      const side = event.clientX > bounds.left + bounds.width / 2 ? 1 : -1;
      swing.set(side * 3.2);
      settle(120);
    };

    card?.addEventListener('pointermove', handleBrush);
    card?.addEventListener('click', handleFlick);

    return () => {
      cancelAnimationFrame(releaseFrame);
      window.clearTimeout(release);
      card?.removeEventListener('pointermove', handleBrush);
      card?.removeEventListener('click', handleFlick);
    };
  }, [reduceMotion, swing]);

  return { cardRef, swing };
}

export function HeroSection({
  navigationRef,
}: {
  navigationRef: Ref<HTMLElement>;
}) {
  const { cardRef, swing } = useBadgeSwing();

  return (
    <section className="hero-paper" id="top" aria-labelledby="hero-heading">
      <TopoLayer />
      <HeroNavigation elementRef={navigationRef} />

      <div className="folder-tab" aria-hidden="true">
        Portfolio file / 2026
      </div>

      <div className="hero-grid">
        <motion.div
          className="portrait-stage"
          aria-label={`Portrait of ${personal.name}`}
          style={{ rotate: swing }}
          initial={{ y: -44 }}
          animate={{ y: 0 }}
          transition={{ type: 'spring', stiffness: 170, damping: 15 }}
        >
          <div className="lanyard" aria-hidden="true">
            <span />
            <span />
          </div>

          <div className="portrait-stamp" ref={cardRef}>
            <div className="id-card">
              <div className="portrait-window">
                <img
                  src="/assets/portrait.jpg"
                  alt={`${personal.name} seated in a restaurant, wearing glasses and a black shirt`}
                  width="2160"
                  height="2880"
                  fetchPriority="high"
                />
              </div>
              <div className="id-card-footer">
                <p>hello po...</p>
              </div>
              <span className="fastener fastener-left" aria-hidden="true" />
              <span className="fastener fastener-right" aria-hidden="true" />
            </div>
          </div>
        </motion.div>

        <div className="hero-copy">
          <h1 id="hero-heading">
            <span className="hero-name-line">Nikolas Josef</span>
            <span>P. Dalisay</span>
          </h1>

          <p className="hero-lede">
            I&apos;m a <strong>full-stack developer</strong> and Computer
            Science student building secure, human-centered products from
            interface to infrastructure.
          </p>

          <div className="hero-actions">
            <a className="button button-primary" href="#projects">
              Explore projects <ArrowDownRight aria-hidden="true" />
            </a>
            <a
              className="button button-secondary"
              href={personal.resume}
              download
            >
              Resume <Download aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <a className="scroll-cue" href="#about">
        Scroll for more! <ArrowDownRight aria-hidden="true" />
      </a>
    </section>
  );
}
