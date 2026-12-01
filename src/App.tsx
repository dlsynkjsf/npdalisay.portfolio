import { useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll } from 'motion/react';
import {
  HeroNavigation,
  MobileDock,
  PersistentNavigation,
} from '@/src/components/navigation/SiteNavigation';
import { useActiveSections } from '@/src/components/navigation/use-active-sections';
import { AboutSection } from '@/src/components/sections/AboutSection';
import { ContactSection } from '@/src/components/sections/ContactSection';
import { WorkSection } from '@/src/components/sections/WorkSection';
import { PartySection } from '@/src/features/party';
import { TitleScreen } from '@/src/features/title-screen';
import { ClickSparks } from '@/src/shared/components/ClickSparks';
import { SoundProvider } from '@/src/shared/viewModels/sound';

const trackedSections = ['top', 'about', 'skills', 'experience', 'projects', 'contact'] as const;

export default function Home() {
  const heroNavRef = useRef<HTMLElement>(null);
  const [showPersistentNav, setShowPersistentNav] = useState(false);
  const { scrollYProgress } = useScroll();
  const activeSections = useActiveSections(trackedSections);

  useEffect(() => {
    const heroNav = heroNavRef.current;
    if (!heroNav) return;

    const observer = new IntersectionObserver(
      ([entry]) => setShowPersistentNav(!entry.isIntersecting),
      { threshold: 0 },
    );

    observer.observe(heroNav);
    return () => observer.disconnect();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <SoundProvider>
        <ClickSparks />
        <motion.div className="reading-progress" aria-hidden="true" style={{ scaleX: scrollYProgress }} />
        {showPersistentNav && <MobileDock active={activeSections} />}
        <PersistentNavigation visible={showPersistentNav} active={activeSections} />

        <main className="site-shell">
          <TitleScreen nav={<HeroNavigation elementRef={heroNavRef} />} />
          <AboutSection />
          <PartySection />
          <WorkSection />
          <ContactSection />
        </main>
      </SoundProvider>
    </MotionConfig>
  );
}
