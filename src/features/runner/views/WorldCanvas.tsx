import { useCallback, useEffect, useRef } from 'react';
import type { ZoneId } from '@/lib/portfolio-data';
import { useReducedMotion } from '@/src/shared/viewModels/motion';
import type { WorldSession } from '../viewModels/world-session';
import { useGameControls } from './useGameControls';
import { createRenderer } from './world-renderer';

type WorldCanvasProps = {
  session: WorldSession;
  gameMode: boolean;
  onExit: () => void;
};

function showScore(el: HTMLSpanElement | null, value: number) {
  const text = String(value).padStart(6, '0');
  if (el && el.textContent !== text) el.textContent = text;
}

function middleSection() {
  const middle = window.innerHeight / 2;
  return [...document.querySelectorAll<HTMLElement>('[data-zone]')].find(
    (el) => {
      const rect = el.getBoundingClientRect();
      return rect.top <= middle && rect.bottom > middle;
    },
  );
}

function useGameFocus(gameMode: boolean) {
  const wasGame = useRef(false);
  useEffect(() => {
    if (gameMode === wasGame.current) return;
    wasGame.current = gameMode;
    document.documentElement.classList.toggle('game', gameMode);
    const frame = requestAnimationFrame(() => {
      if (gameMode) {
        document.querySelector<HTMLElement>('.game-ui .exit')?.focus();
        return;
      }
      const launcher = [
        ...document.querySelectorAll<HTMLElement>('.gamepad'),
      ].find((el) => el.offsetParent !== null);
      (launcher ?? middleSection()?.querySelector<HTMLElement>('h2'))?.focus();
    });
    return () => {
      cancelAnimationFrame(frame);
      document.documentElement.classList.remove('game');
    };
  }, [gameMode]);
}

export function WorldCanvas({ session, gameMode, onExit }: WorldCanvasProps) {
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLSpanElement>(null);
  const hiRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLSpanElement>(null);
  const statusRef = useRef<HTMLOutputElement>(null);
  const wakeRef = useRef<() => void>(() => {});
  const press = useCallback(() => {
    session.press();
    wakeRef.current();
  }, [session]);

  useGameFocus(gameMode);
  useGameControls(gameMode, session, press, onExit);

  useEffect(() => {
    const renderer = createRenderer(canvasRef.current!);
    const wrap = wrapRef.current!;
    const status = statusRef.current!;
    let lastScroll = window.scrollY;
    let last = performance.now();
    let lastDraw = -Infinity;
    let covered = false;
    let measure = true;
    let raf = 0;

    function wake() {
      if (raf || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
    wakeRef.current = wake;
    const size = () => {
      renderer.resize(window.innerWidth, window.innerHeight);
      session.resize(renderer.width);
      measure = true;
      wake();
    };
    const onScroll = () => {
      session.scroll((window.scrollY - lastScroll) / renderer.pixelScale);
      lastScroll = window.scrollY;
      measure = true;
      wake();
    };

    const title = document.getElementById('top');
    const observer = new IntersectionObserver(
      ([entry]) => {
        covered = entry.intersectionRect.height >= window.innerHeight - 1;
        wake();
      },
      { threshold: [0.5, 0.75, 0.9, 0.95, 0.99, 1] },
    );

    function loop(t: number) {
      raf = 0;
      if (document.hidden || (covered && !session.inGame)) return;
      if (measure) {
        const zone = middleSection()?.dataset.zone as ZoneId | undefined;
        session.setZone(zone ?? 'street');
        measure = false;
      }
      const frame = session.advance(Math.max(0, Math.min(48, t - last)));
      last = t;
      if (frame.moving || frame.blend < 1) raf = requestAnimationFrame(loop);
      if (!frame.game && frame.moving && t - lastDraw < 32) return;
      lastDraw = t;
      renderer.draw(frame, t);

      if (status.textContent !== frame.announcement)
        status.textContent = frame.announcement;
      const game = frame.game;
      wrap.classList.toggle('is-hit', !!game?.over);
      if (!game) return;
      showScore(scoreRef.current, game.score);
      showScore(hiRef.current, game.best);
      const pop = popRef.current;
      const label = game.milestone ? String(game.milestone) : '';
      if (pop && pop.textContent !== label) {
        pop.textContent = label;
        pop.classList.remove('on');
        if (label) {
          void pop.offsetWidth;
          pop.classList.add('on');
        }
      }
    }

    size();
    if (title) observer.observe(title);
    window.addEventListener('resize', size);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', wake);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('resize', size);
      window.removeEventListener('scroll', onScroll);
    };
  }, [session]);

  useEffect(() => wakeRef.current(), [gameMode, reduced]);

  return (
    <>
      <div
        className="world"
        ref={wrapRef}
        data-game={gameMode || undefined}
        aria-hidden={gameMode ? undefined : true}
      >
        <canvas ref={canvasRef} className="world-canvas" aria-hidden="true" />
        <div className="world-scrim" aria-hidden="true" />
        <div className="hit-flash" aria-hidden="true" />
        {gameMode && (
          <div className="game-ui" onPointerDown={press}>
            <div className="score-hud" aria-hidden="true">
              <span className="lab">SCORE</span>
              <span ref={scoreRef} className="num">
                000000
              </span>
              <span className="lab">HI</span>
              <span ref={hiRef} className="num">
                000000
              </span>
              <span ref={popRef} className="score-pop" />
            </div>
            <button
              type="button"
              className="btn exit"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={onExit}
            >
              <kbd className="key">Esc</kbd>
              Exit
            </button>
            <p className="game-hint">
              <span>Space / tap to jump</span>
              <span>Hold Down / S to duck</span>
            </p>
            <button
              type="button"
              className="btn duck"
              aria-label="Hold to duck"
              onPointerDown={(event) => {
                event.stopPropagation();
                event.currentTarget.setPointerCapture(event.pointerId);
                session.duck(event.pointerId, true);
              }}
              onPointerUp={(event) => session.duck(event.pointerId, false)}
              onLostPointerCapture={(event) =>
                session.duck(event.pointerId, false)
              }
              onContextMenu={(event) => event.preventDefault()}
            >
              <span aria-hidden="true">&#9660;</span> Hold to duck
            </button>
            <div className="game-over">
              <b>Game Over</b>
              <span>Press Space / Tap to retry</span>
            </div>
          </div>
        )}
      </div>
      <output ref={statusRef} className="sr-only" aria-live="polite" />
    </>
  );
}
