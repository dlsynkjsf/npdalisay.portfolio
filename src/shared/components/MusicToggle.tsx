import { useSound } from '../viewModels/sound';
import { PixelSprite } from './PixelSprite';
import { PixelToggleIcon } from './PixelToggleIcon';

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
const SPARK = ['.X.', 'XXX', '.X.'];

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
      className={`icon-button music-toggle ${enabled ? 'on' : 'off'} ${className}${tipAbove ? ' tip-up' : ''}`}
      aria-label="Sound"
      aria-pressed={enabled}
      onClick={toggle}
    >
      <PixelToggleIcon rows={NOTE} enabled={enabled}>
        <span className="music-spark">
          <PixelSprite rows={SPARK} palette={PAL_SPARK} scale={2} />
        </span>
      </PixelToggleIcon>
      <span className="tip" aria-hidden="true">
        {enabled ? 'Sound on' : 'Sound off'}
      </span>
    </button>
  );
}
