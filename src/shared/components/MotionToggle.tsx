import { useMotionPreference } from '../viewModels/motion';
import { PixelToggleIcon } from './PixelToggleIcon';

const BALL = [
  '...OOO...',
  '.OOCCCOO.',
  '.OCCCCCO.',
  'OCCCCCCCO',
  'OCCCCCCSO',
  'OCCCCCCSO',
  '.OCCCCSO.',
  '.OOCCSOO.',
  '...OOO...',
];
const TRAILS = [
  '......',
  '..OOOO',
  '..OCCC',
  '..OOOO',
  'OCCCCC',
  'OOOOOO',
  '..OCCC',
  '..OOOO',
  '......',
];

const SPACE = '...............';
const MOVING = [
  SPACE,
  SPACE,
  SPACE,
  ...BALL.map((row, i) => TRAILS[i] + row),
  SPACE,
  SPACE,
  SPACE,
];
const STILL = [
  SPACE,
  SPACE,
  SPACE,
  ...BALL.map((row) => '..' + row + '....'),
  SPACE,
  SPACE,
  SPACE,
];

export function MotionToggle({ tipAbove = false }: { tipAbove?: boolean }) {
  const { reduced, toggle } = useMotionPreference();
  return (
    <button
      type="button"
      className={`icon-button motion-toggle ${reduced ? 'off' : 'on'}${tipAbove ? ' tip-up' : ''}`}
      aria-label="Reduce motion"
      aria-pressed={reduced}
      data-no-sparks
      onClick={toggle}
    >
      <PixelToggleIcon rows={reduced ? STILL : MOVING} enabled={!reduced} />
      <span className="tip" aria-hidden="true">
        {reduced ? 'Reduced motion on' : 'Reduce motion'}
      </span>
    </button>
  );
}
