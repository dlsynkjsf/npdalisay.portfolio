import { useEffect, useLayoutEffect, useRef } from 'react';
import type { ZoneId } from '@/lib/portfolio-data';
import type { SoundCue } from '@/src/shared/models/sound-cues';
import { GAME_KINDS, NIKO_FRAC, hazardsIn, type Hz } from '../models/hazards';
import {
  RUN,
  createRun,
  hitsHazard,
  jump,
  runScore,
  stepRun,
  type Run,
} from '../models/run';
import { createRenderer } from './world-renderer';

type WorldCanvasProps = {
  zone: ZoneId;
  gameMode: boolean;
  onExit: () => void;
  loadBest: () => number;
  saveBest: (score: number) => void;
  cue: (name: SoundCue) => void;
};

const pad = (n: number) => String(Math.max(0, Math.floor(n))).padStart(6, '0');
/** Idle auto-run speed in art px per ms, and how far one scrolled CSS px moves the world. */
const IDLE_SPEED = 0.022;
const SCROLL_FACTOR = 1.6;

/** Full-screen pixel world behind the page. Scrolling walks Niko through each section's scene; game mode turns it into a runner. */
export function WorldCanvas({
  zone,
  gameMode,
  onExit,
  loadBest,
  saveBest,
  cue,
}: WorldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLSpanElement>(null);
  const hiRef = useRef<HTMLSpanElement>(null);
  const overRef = useRef<HTMLDivElement>(null);
  const live = useRef({ zone, gameMode, onExit, saveBest, cue });
  useLayoutEffect(() => {
    live.current = { zone, gameMode, onExit, saveBest, cue };
  });
  const jumpRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current!;
    const wrap = wrapRef.current!;
    const renderer = createRenderer(canvas);
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let world = 0;
    let from: ZoneId = live.current.zone;
    let to: ZoneId = from;
    let blend = 1;
    let lastScroll = window.scrollY;
    let last = performance.now();
    let lastDraw = 0;
    let dirty = true;
    let covered = false;
    let best = loadBest();
    let run: Run | null = null;
    let raf = 0;

    const size = () => {
      renderer.resize(window.innerWidth, window.innerHeight);
      dirty = true;
    };
    size();
    window.addEventListener('resize', size);

    const onScroll = () => {
      const dy = Math.abs(window.scrollY - lastScroll);
      lastScroll = window.scrollY;
      if (!reducedQuery.matches)
        world += dy / ((window.innerWidth >= 1000 ? 3 : 2) * SCROLL_FACTOR);
      dirty = true;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // Skip drawing while the title screen fills the viewport and hides the world.
    const top = document.getElementById('top');
    const titleObserver = top
      ? new IntersectionObserver(
          ([entry]) => {
            covered = entry.intersectionRect.height >= window.innerHeight - 1;
            dirty = true;
          },
          { threshold: [0.5, 0.75, 0.9, 0.95, 0.99, 1] },
        )
      : null;
    if (top) titleObserver?.observe(top);

    const startRun = () => {
      run = createRun(world);
      wrap.classList.remove('is-hit');
      overRef.current?.classList.remove('on');
    };
    const endRun = () => {
      if (!run || run.over) return;
      run.over = true;
      const score = runScore(run, world);
      if (score > best) {
        best = score;
        live.current.saveBest(best);
      }
      live.current.cue('hit');
      wrap.classList.remove('is-hit');
      void wrap.offsetWidth;
      wrap.classList.add('is-hit');
      overRef.current?.classList.add('on');
    };
    const press = () => {
      if (!run) return;
      if (run.over) {
        startRun();
        return;
      }
      if (run.y <= 0.01) {
        jump(run);
        live.current.cue('jump');
      }
    };
    jumpRef.current = press;

    const onKey = (event: KeyboardEvent) => {
      if (!live.current.gameMode) return;
      if (event.code === 'Escape') {
        live.current.onExit();
        return;
      }
      if (event.code === 'Space' || event.code === 'ArrowUp') {
        event.preventDefault();
        press();
      }
    };
    window.addEventListener('keydown', onKey);

    let wasGame = false;
    let lastMilestone = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) {
        last = t;
        return;
      }
      const dt = Math.min(48, t - last);
      last = t;
      const reduced = reducedQuery.matches;
      const { zone: target, gameMode } = live.current;
      if (gameMode && !wasGame) {
        startRun();
        lastMilestone = 0;
      }
      if (!gameMode && wasGame) {
        run = null;
        overRef.current?.classList.remove('on');
        wrap.classList.remove('is-hit');
      }
      wasGame = gameMode;
      if (target !== to) {
        from = to;
        to = target;
        blend = reduced ? 1 : 0;
        dirty = true;
      }
      if (blend < 1) {
        blend = Math.min(1, blend + dt / 800);
        dirty = true;
      }
      if (run && !run.over) {
        world += stepRun(run, dt);
        dirty = true;
      } else if (!run && !reduced && !covered) {
        world += IDLE_SPEED * dt;
        dirty = true;
      }
      if (!dirty || covered || t - lastDraw < 32) return;
      lastDraw = t;
      dirty = false;

      let game: null | { lift: number; over: boolean; hazards: Hz[] } = null;
      if (run) {
        const wx0 = Math.floor(world);
        const nikoWorldX = wx0 + Math.round(renderer.W * NIKO_FRAC);
        const hazards = hazardsIn(
          wx0 - 20,
          wx0 + renderer.W + 40,
          () => GAME_KINDS,
          true,
        ).filter(
          (o) =>
            o.x >
            run!.start + Math.round(renderer.W * NIKO_FRAC) + RUN.graceDistance,
        );
        game = { lift: run.y, over: run.over, hazards };
        if (!run.over) {
          if (hitsHazard(nikoWorldX, run.y, hazards)) endRun();
          const score = runScore(run, world);
          if (scoreRef.current) scoreRef.current.textContent = pad(score);
          if (Math.floor(score / 100) > lastMilestone) {
            lastMilestone = Math.floor(score / 100);
            live.current.cue('milestone');
          }
        }
        if (hiRef.current)
          hiRef.current.textContent = pad(Math.max(best, runScore(run, world)));
      }
      const moving = !reduced && (run ? !run.over : true);
      renderer.draw(
        { world, from, to, tlv: blend, t, reduced: reduced && !run, game },
        moving,
      );
    };
    raf = requestAnimationFrame(loop);
    void document.fonts.ready.then(() => {
      dirty = true;
    });

    return () => {
      cancelAnimationFrame(raf);
      titleObserver?.disconnect();
      window.removeEventListener('resize', size);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, [loadBest]);

  return (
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
        <div className="game-ui" onPointerDown={() => jumpRef.current()}>
          <div className="score-hud" aria-hidden="true">
            <span className="lab">SCORE</span>
            <span ref={scoreRef} className="num">
              000000
            </span>
            <span className="lab">HI</span>
            <span ref={hiRef} className="num">
              {pad(loadBest())}
            </span>
          </div>
          <button
            type="button"
            className="btn exit"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => live.current.onExit()}
          >
            Esc · Exit
          </button>
          <p className="game-hint">Press Space / Tap to jump</p>
          <div className="game-over" ref={overRef}>
            <b>Game Over</b>
            <span>Press Space / Tap to retry</span>
          </div>
        </div>
      )}
    </div>
  );
}
