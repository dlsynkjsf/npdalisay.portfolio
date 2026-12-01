import { MotionConfig, motion, useScroll } from 'motion/react';
import { ContactSection } from '@/src/components/sections/ContactSection';
import { WorkSection } from '@/src/components/sections/WorkSection';
import { InventorySection } from '@/src/features/inventory';
import {
  ControllerDock,
  HeroHud,
  PersistentHud,
  SettingsChip,
  trackedSectionIds,
  useHudVisibility,
} from '@/src/features/navigation';
import { PartySection } from '@/src/features/party';
import { ProfileSection } from '@/src/features/profile';
import { QuestLog } from '@/src/features/quest-log';
import { RunnerStrip } from '@/src/features/runner';
import { TitleScreen } from '@/src/features/title-screen';
import { ClickSparks } from '@/src/shared/components/ClickSparks';
import { useActiveSections } from '@/src/shared/hooks/useActiveSections';
import { SoundProvider } from '@/src/shared/viewModels/sound';

export default function Home() {
  const { heroNavRef, showHud } = useHudVisibility();
  const { scrollYProgress } = useScroll();
  const activeSections = useActiveSections(trackedSectionIds);

  return (
    <MotionConfig reducedMotion="user">
      <SoundProvider>
        <ClickSparks />
        <motion.div
          className="reading-progress"
          aria-hidden="true"
          style={{ scaleX: scrollYProgress }}
        />
        {showHud && (
          <>
            <ControllerDock active={activeSections} />
            <SettingsChip />
          </>
        )}
        <PersistentHud visible={showHud} active={activeSections} />

        <main className="site-shell arcade-shell">
          <TitleScreen nav={<HeroHud elementRef={heroNavRef} />} />
          <ProfileSection />
          <InventorySection />
          <PartySection />
          <QuestLog />
          <WorkSection />
          <ContactSection />
        </main>
        <RunnerStrip activeSections={activeSections} />
      </SoundProvider>
    </MotionConfig>
  );
}
