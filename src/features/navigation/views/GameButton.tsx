import { useReducedMotion } from '@/src/shared/hooks/useMediaQuery';

/** 16x9 pixel gamepad drawn as crisp SVG rects: cream body, ink outline and d-pad, oxide face buttons. */
const ROWS = [
  '..OOOOOOOOOOOO..',
  '.OCCCCCCCCCCCCO.',
  'OCCCOCCCCCCCRCCO',
  'OCCOOOCCCCCRCRCO',
  'OCCCOCCCCCCCRCCO',
  'OCCCCCCCCCCCCCCO',
  'OCCCCCOOOOOCCCCO',
  '.OCCCO....OCCCO.',
  '..OOO......OOO..',
];
const FILL: Record<string, string> = {
  O: 'var(--ink)',
  C: 'var(--paper-raised)',
  R: 'var(--oxide)',
};

function Gamepad() {
  return (
    <svg
      className="pad-svg"
      viewBox="0 0 16 9"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {ROWS.flatMap((row, y) =>
        row
          .split('')
          .map((ch, x) =>
            FILL[ch] ? (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width={1}
                height={1}
                fill={FILL[ch]}
              />
            ) : null,
          ),
      )}
    </svg>
  );
}

/** Starts the background runner game. Not offered under reduced motion, where the game is unavailable. */
export function GameButton({ onClick }: { onClick: () => void }) {
  if (useReducedMotion()) return null;
  return (
    <button
      type="button"
      className="music-toggle gamepad"
      aria-label="Game mode"
      onClick={onClick}
    >
      <span className="music-icon pad-icon" aria-hidden="true">
        <Gamepad />
      </span>
      <span className="tip" aria-hidden="true">
        Game mode
      </span>
    </button>
  );
}
