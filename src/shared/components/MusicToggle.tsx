import { useSound } from '../viewModels/sound';
import { PixelSprite } from './PixelSprite';

const NOTE = [
  '.......OOOOOO..',
  '.......OCCCCCO.',
  '.......OCCCCCCO',
  '.......OCOOOCCO',
  '.......OCO.OCCO',
  '.......OCO..OCO',
  '.......OCO...OO',
  '.......OCO.....',
  '.......OCO.....',
  '..OOOO.OCO.....',
  '.OCCCCOOCO.....',
  'OCCCCCCOCO.....',
  'OCCCCCCCO......',
  '.OCCCCCO.......',
  '..OOOOO........',
];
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
const SPARK = ['.X.', 'XXX', '.X.'];

const PAL_ON = { O: [23, 24, 23], C: [247, 241, 227] } as const;
const PAL_OFF = { O: [23, 24, 23], C: [213, 164, 154] } as const;
const PAL_BADGE = {
  O: [23, 24, 23],
  R: [139, 52, 47],
  X: [247, 241, 227],
} as const;
const PAL_SPARK = { X: [247, 241, 227] } as const;

/** Pixel music-note sound toggle. Sound stays off until the visitor presses it. */
export function MusicToggle({
  className = '',
  tipAbove = false,
}: {
  className?: string;
  tipAbove?: boolean;
}) {
  const { enabled, toggle } = useSound();
  return (
    <button
      type="button"
      className={`music-toggle ${enabled ? 'on' : 'off'} ${className}${tipAbove ? ' tip-up' : ''}`}
      aria-label="Sound"
      aria-pressed={enabled}
      onClick={toggle}
    >
      <span className="music-icon" aria-hidden="true">
        <PixelSprite
          rows={NOTE}
          palette={enabled ? PAL_ON : PAL_OFF}
          scale={2}
        />
        {enabled ? (
          <span className="music-spark">
            <PixelSprite rows={SPARK} palette={PAL_SPARK} scale={2} />
          </span>
        ) : (
          <span className="music-badge">
            <PixelSprite rows={BADGE} palette={PAL_BADGE} scale={2} />
          </span>
        )}
      </span>
      <span className="tip" aria-hidden="true">
        {enabled ? 'Sound on' : 'Sound off'}
      </span>
    </button>
  );
}
