import './shared/styles/arcade-ui.css';
import './shared/styles/arcade-motion.css';
import { useLayoutEffect } from 'react';
import { MotionConfig } from 'motion/react';
import {
  MotionProvider,
  useMotionPreference,
} from '@/src/shared/viewModels/motion';
import { ContactSection, SiteFooter } from '@/src/features/contact';
import { ItemShopSection } from '@/src/features/inventory';
import {
  ArcadeNav,
  trackedSectionIds,
  useHudVisibility,
} from '@/src/features/navigation';
import { PartySection } from '@/src/features/party';
import { AboutSection } from '@/src/features/profile';
import { StageSelectSection } from '@/src/features/projects';
import { WorldMapSection } from '@/src/features/quest-log';
import { WorldCanvas, useWorldViewModel } from '@/src/features/runner';
import {
  ScreenWipe,
  TitleScreen,
  useScreenTransition,
} from '@/src/features/title-screen';
import { ClickSparks } from '@/src/shared/components/ClickSparks';
import { useActiveSections } from '@/src/shared/hooks/useActiveSections';
import { useInitialHashScroll } from '@/src/shared/hooks/useInitialHashScroll';
import { useScreenBoot } from '@/src/shared/hooks/useScreenBoot';
import { SoundProvider } from '@/src/shared/viewModels/sound';
import { sectionTarget } from '@/src/shared/views/section-target';

function Arcade() {
  const { reduced, policy } = useMotionPreference();
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.motion = reduced ? 'reduced' : 'full';
    return () => {
      delete root.dataset.motion;
    };
  }, [reduced]);
  const active = useActiveSections(trackedSectionIds);
  const showBar = useHudVisibility(active);
  const world = useWorldViewModel();
  const { wipeRef, navigate, startGame, start, starting } = useScreenTransition(
    world.startGame,
    sectionTarget,
  );
  useInitialHashScroll();
  useScreenBoot();

  return (
    <MotionConfig reducedMotion={policy}>
      <ClickSparks />
      {!reduced && <ScreenWipe ref={wipeRef} />}
      <WorldCanvas
        session={world.session}
        gameMode={world.game}
        onExit={world.exitGame}
      />
      {showBar && !world.game && (
        <ArcadeNav
          active={active}
          onNavigate={navigate}
          onStartGame={startGame}
        />
      )}
      <div className="page" inert={world.game || undefined}>
        <div className="arcade-shell">
          <TitleScreen start={start} starting={starting} />
        </div>
        <main className="screens">
          <AboutSection />
          <ItemShopSection />
          <PartySection />
          <WorldMapSection />
          <StageSelectSection />
          <ContactSection />
        </main>
        <SiteFooter />
      </div>
    </MotionConfig>
  );
}

export default function Home() {
  return (
    <MotionProvider>
      <SoundProvider>
        <Arcade />
      </SoundProvider>
    </MotionProvider>
  );
}
