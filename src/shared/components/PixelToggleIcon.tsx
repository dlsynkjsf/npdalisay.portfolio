import type { ReactNode } from 'react';
import { PAL } from '../models/pixel';
import { PixelSprite } from './PixelSprite';

const BADGE = [
  'OOOOOOOO',
  'ORRRRRRO',
  'ORXRRXRO',
  'ORRXXRRO',
  'ORRXXRRO',
  'ORXRRXRO',
  'ORRRRRRO',
  'OOOOOOOO',
];

const ON = { O: PAL.ink, C: PAL.raised, S: PAL.oxs };
const OFF = { O: PAL.ink, C: PAL.oxs, S: PAL.ox };
const BADGE_COLORS = { O: PAL.ink, R: PAL.ox, X: PAL.raised };

export function PixelToggleIcon({
  rows,
  enabled,
  children,
}: {
  rows: readonly string[];
  enabled: boolean;
  children?: ReactNode;
}) {
  return (
    <span className="button-icon" aria-hidden="true">
      <PixelSprite rows={rows} palette={enabled ? ON : OFF} scale={2} />
      {enabled ? (
        children
      ) : (
        <span className="off-badge">
          <PixelSprite rows={BADGE} palette={BADGE_COLORS} scale={2} />
        </span>
      )}
    </span>
  );
}
