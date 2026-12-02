import { useEffect, useLayoutEffect, useRef } from 'react';
import { PK } from '@/src/shared/models/pixel';
import { gameAvailable, keysCaptured } from '../models/game';
import { drawNumber } from '../models/pixel-digits';
import { composeRunnerFrame, createRunnerScratch } from '../models/runner-frame';
import { STRIP_H } from '../models/world';
import { useRunnerViewModel } from '../viewModels/useRunnerViewModel';

const JUMP_KEYS = new Set([' ', 'arrowup', 'w']);

export function RunnerStrip({
  activeSections,
}: {
  activeSections: readonly string[];
}) {
  const vm = useRunnerViewModel({ activeSections });
  const stripRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const nikoRef = useRef<HTMLButtonElement>(null);
  const { RP, W } = vm.geometry;
  const {
    visible,
    reduced,
    zone,
    engine,
    mode,
    start,
    exit,
    pressJump,
    releaseJump,
    pauseGame,
    advanceGame,
  } = vm;
  const active = keysCaptured(mode);
  const redrawZone = reduced ? zone : null;

  useLayoutEffect(() => {
    if (!active && visible && document.activeElement === stripRef.current) {
      playRef.current?.focus({ preventScroll: true });
    }
  }, [active, visible]);

  useEffect(() => {
    if (!visible) return;
    document.documentElement.style.setProperty(
      '--runner-h',
      `${STRIP_H * RP}px`,
    );
    return () => {
      document.documentElement.style.removeProperty('--runner-h');
    };
  }, [visible, RP]);

  useEffect(() => {
    if (!active || !visible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      const key = event.key.toLowerCase();
      const target = event.target;
      if (key === 'escape') {
        event.preventDefault();
        if (target instanceof Node && stripRef.current?.contains(target)) {
          stripRef.current.focus({ preventScroll: true });
        }
        exit();
      } else if (JUMP_KEYS.has(key)) {
        if (
          target instanceof HTMLElement &&
          (target.isContentEditable ||
            target.closest('input, textarea, select') ||
            (key === ' ' && target.closest('button, [role="button"]')))
        )
          return;
        event.preventDefault();
        if (event.repeat) return;
        if (mode === 'over') start();
        else pressJump();
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (JUMP_KEYS.has(event.key.toLowerCase())) releaseJump();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', pauseGame);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', pauseGame);
    };
  }, [active, visible, mode, start, exit, pressJump, releaseJump, pauseGame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !visible) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const image = context.createImageData(W, STRIP_H);
    const pixels = new Uint32Array(image.data.buffer);
    const scratch = createRunnerScratch(W);
    let request: number | null = null;
    let inView = false;
    let lastFrame: number | null = null;
    let lastDraw = -Infinity;
    let drewGame = false;

    const draw = (t: number, game: ReturnType<typeof advanceGame> = null) => {
      const { nikoBox } = composeRunnerFrame(pixels, W, {
        world: game?.state.x ?? engine.world,
        marks: game?.marks ?? engine.marks,
        moving: game ? game.state.mode === 'playing' : engine.isMoving(t),
        t,
        reduced,
        followers: !game && engine.followers,
        game: game?.state,
      }, scratch);
      if (game) {
        const current = String(game.state.score);
        const high = `HI ${game.best}`;
        const right = W - Math.ceil(62 / RP);
        const highX = right - high.length * 4;
        const currentX = highX - 4 - current.length * 4;
        if (game.zone === 'save') {
          for (let y = 3; y < 12; y++) {
            pixels.fill(
              PK.paper,
              y * W + Math.max(0, currentX - 2),
              y * W + right + 1,
            );
          }
        }
        drawNumber(pixels, W, current, currentX, 5, PK.ink);
        drawNumber(
          pixels,
          W,
          high,
          highX,
          5,
          t < game.flashUntil ? PK.ox : PK.ink,
        );
      } else if (nikoRef.current) {
        const width = Math.max(44, nikoBox.w * RP);
        const left = nikoBox.x * RP - (width - nikoBox.w * RP) / 2;
        const target = nikoRef.current.style;
        target.transform = `translate(${left}px, ${nikoBox.y * RP}px)`;
        target.width = `${width}px`;
        target.height = `${nikoBox.h * RP}px`;
        target.visibility = 'visible';
      }
      context.putImageData(image, 0, 0);
      lastDraw = t;
    };

    if (reduced) {
      draw(0);
      return;
    }

    const tick = (t: number) => {
      request = null;
      if (!inView || document.hidden) return;
      const dt = lastFrame === null ? 0 : Math.min(t - lastFrame, 50);
      lastFrame = t;
      const game = advanceGame(dt, t);
      if (!game) engine.advance(dt, t);
      if (
        game?.state.mode === 'playing' ||
        drewGame !== !!game ||
        (!game && engine.isMoving(t)) ||
        t - lastDraw >= 90
      ) {
        draw(t, game);
        drewGame = !!game;
      }
      request = window.requestAnimationFrame(tick);
    };
    const updateLoop = () => {
      if (document.hidden || !inView) {
        if (request !== null) window.cancelAnimationFrame(request);
        request = null;
        lastFrame = null;
        pauseGame();
      } else if (request === null) {
        request = window.requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateLoop();
    });
    observer.observe(canvas);
    document.addEventListener('visibilitychange', updateLoop);
    return () => {
      if (request !== null) window.cancelAnimationFrame(request);
      observer.disconnect();
      document.removeEventListener('visibilitychange', updateLoop);
    };
    // The static reduced-motion frame redraws on a zone change; the live loop reads the zone itself.
  }, [visible, reduced, W, RP, redrawZone, engine, advanceGame, pauseGame]);

  const startFromButton = () => {
    stripRef.current?.focus({ preventScroll: true });
    start();
  };

  return (
    <section
      ref={stripRef}
      className="runner-strip"
      data-shown={visible}
      data-mode={mode}
      data-no-sparks={active || undefined}
      aria-label="Runner mini-game"
      style={{ height: STRIP_H * RP }}
      tabIndex={-1}
      onPointerDown={(event) => {
        if (!active || !event.isPrimary || event.button !== 0) return;
        if (mode === 'over') {
          start();
          return;
        }
        event.currentTarget.setPointerCapture(event.pointerId);
        pressJump();
      }}
      onPointerUp={releaseJump}
      onPointerCancel={releaseJump}
      onLostPointerCapture={releaseJump}
    >
      {visible && mode === 'decoration' && gameAvailable(reduced) && (
        <button
          ref={playRef}
          type="button"
          className="runner-play sr-only-focusable"
          onClick={startFromButton}
        >
          Play the runner mini-game
        </button>
      )}
      <canvas
        ref={canvasRef}
        className="runner-canvas"
        width={W}
        height={STRIP_H}
        style={{ width: W * RP, height: STRIP_H * RP }}
        aria-hidden="true"
      />
      {visible && mode === 'decoration' && gameAvailable(reduced) && (
        <button
          ref={nikoRef}
          type="button"
          className="runner-niko"
          aria-hidden="true"
          tabIndex={-1}
          onClick={startFromButton}
        />
      )}
      {active && (
        <button
          type="button"
          className="runner-exit"
          aria-label="Exit game"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => {
            stripRef.current?.focus({ preventScroll: true });
            exit();
          }}
        >
          ×
        </button>
      )}
      {mode === 'over' && (
        <div className="runner-over">
          Game over · Tap or Space to retry · Esc to exit
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {vm.announcement}
      </p>
    </section>
  );
}
