import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  WIPE_COLS,
  WIPE_COVER_MS,
  WIPE_REVEAL_MS,
  WIPE_ROWS,
  wipeOrder,
} from '../models/wipe';

export type ScreenWipeHandle = {
  cover(): Promise<void>;
  reveal(): Promise<void>;
};

type WipePhase = { covering: boolean; finish: () => void };
const cellCount = WIPE_COLS * WIPE_ROWS;

export const ScreenWipe = forwardRef<ScreenWipeHandle>(
  function ScreenWipe(_, ref) {
    const gridRef = useRef<HTMLDivElement>(null);
    const [phase, setPhase] = useState<WipePhase | null>(null);

    useImperativeHandle(ref, () => {
      const wipe = (covering: boolean) =>
        new Promise<void>((finish) => {
          setPhase({ covering, finish });
        });
      return { cover: () => wipe(true), reveal: () => wipe(false) };
    }, []);

    useEffect(() => {
      const cells = gridRef.current?.children;
      if (!phase || !cells) return;

      const { covering, finish } = phase;
      const order = wipeOrder(cellCount);
      const duration = covering ? WIPE_COVER_MS : WIPE_REVEAL_MS;
      const startedAt = performance.now();
      let count = 0;
      const update = (now: number) => {
        const elapsed = now - startedAt;
        const nextCount = Math.min(
          cellCount,
          Math.floor((elapsed / duration) * cellCount) + 1,
        );
        while (count < nextCount) {
          cells[order[count++]].classList.toggle(
            'title-wipe-covered',
            covering,
          );
        }
        if (elapsed < duration) {
          frame = requestAnimationFrame(update);
        } else {
          if (!covering) setPhase(null);
          finish();
        }
      };
      let frame = requestAnimationFrame(update);

      return () => {
        cancelAnimationFrame(frame);
        finish();
      };
    }, [phase]);

    if (!phase) return null;
    return (
      <div
        ref={gridRef}
        className="title-wipe"
        aria-hidden="true"
        style={{
          gridTemplateColumns: `repeat(${WIPE_COLS}, 1fr)`,
          gridTemplateRows: `repeat(${WIPE_ROWS}, 1fr)`,
        }}
      >
        {Array.from({ length: cellCount }, (_, i) => (
          <span
            key={i}
            data-oxide={
              ((i % WIPE_COLS) + Math.floor(i / WIPE_COLS)) % 2 === 1 ||
              undefined
            }
          />
        ))}
      </div>
    );
  },
);
