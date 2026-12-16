import './shared/styles/arcade-ui.css';
import { MotionConfig } from 'motion/react';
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
import { TitleScreen } from '@/src/features/title-screen';
import { ClickSparks } from '@/src/shared/components/ClickSparks';
import { useActiveSections } from '@/src/shared/hooks/useActiveSections';
import { useInitialHashScroll } from '@/src/shared/hooks/useInitialHashScroll';
import { SoundProvider } from '@/src/shared/viewModels/sound';

function Arcade() {
  const active = useActiveSections(trackedSectionIds);
  const showBar = useHudVisibility(active);
  const world = useWorldViewModel();
  useInitialHashScroll();

  return (
    <>
      <ClickSparks />
      <WorldCanvas
        zone={world.zone}
        gameMode={world.game}
        onExit={world.exitGame}
        loadBest={world.loadBest}
        saveBest={world.saveBest}
        cue={world.cue}
      />
      {showBar && !world.game && (
        <ArcadeNav active={active} onStartGame={world.startGame} />
      )}
      <div className="page" inert={world.game || undefined}>
        <div className="arcade-shell">
          <TitleScreen />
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
    </>
  );
}

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <SoundProvider>
        <Arcade />
      </SoundProvider>
    </MotionConfig>
  );
}
