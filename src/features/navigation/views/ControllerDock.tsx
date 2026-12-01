import { useRef, useState } from 'react';
import { motion, type MotionStyle } from 'motion/react';
import {
  PiBracketsCurlyLight,
  PiEnvelopeSimpleLight,
  PiFolderOpenLight,
  PiHouseSimpleLight,
  PiIdentificationCardLight,
  PiMapTrifoldLight,
  PiRobotLight,
} from 'react-icons/pi';
import { currentDockId, dockItems } from '../models/nav-items';

const dockIcons = {
  top: PiHouseSimpleLight,
  about: PiIdentificationCardLight,
  skills: PiBracketsCurlyLight,
  party: PiRobotLight,
  experience: PiMapTrifoldLight,
  projects: PiFolderOpenLight,
  contact: PiEnvelopeSimpleLight,
};

export function ControllerDock({ active }: { active: readonly string[] }) {
  const isTouchInteraction = useRef(false);
  const [pressedId, setPressedId] = useState<string | null>(null);
  const current = currentDockId(active);
  const currentIndex = dockItems.findIndex(({ id }) => id === current);
  const release = () => setPressedId(null);

  return (
    <motion.nav
      className="dock-controller"
      aria-label="Section navigation"
      initial={{ y: 8 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      style={
        {
          '--dock-index': currentIndex,
          '--dock-count': dockItems.length,
        } as MotionStyle
      }
    >
      <span className="dock-indicator" aria-hidden="true" />
      {dockItems.map(({ id, label }) => {
        const Icon = dockIcons[id];

        return (
          <a
            key={id}
            className="dock-item"
            href={`#${id}`}
            aria-label={`Go to ${label}`}
            aria-current={id === current ? 'location' : undefined}
            data-label={label}
            data-pressed={pressedId === id || undefined}
            onPointerDown={(event) => {
              isTouchInteraction.current = event.pointerType === 'touch';
            }}
            onTouchStart={() => setPressedId(id)}
            onTouchEnd={release}
            onTouchCancel={release}
            onTouchMove={release}
            onContextMenu={(event) => {
              if (isTouchInteraction.current) event.preventDefault();
            }}
          >
            <Icon className="dock-icon" aria-hidden="true" />
          </a>
        );
      })}
    </motion.nav>
  );
}
