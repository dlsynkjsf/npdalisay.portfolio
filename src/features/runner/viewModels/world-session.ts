import type { ZoneId } from '@/lib/portfolio-data';
import type { SoundCue } from '@/src/shared/models/sound-cues';
import { readBest, writeBest } from '../models/best-score';
import { playerX } from '../models/hazards';
import {
  createRun,
  isDucking,
  jump,
  runScore,
  stepRun,
  type Run,
} from '../models/run';

const IDLE_SPEED = 0.022;
const SCROLL_FACTOR = 1.6;
const BLEND_MS = 800;
const INSTRUCTIONS =
  'Space or tap to jump. Hold Down or the Duck button for drones.';

/** One continuous world across scroll, play, retry and exit. The canvas samples it without rendering React every frame. */
export function createWorldSession(
  play: (cue: SoundCue) => void,
  storage?: Pick<Storage, 'getItem' | 'setItem'>,
) {
  let width = 0;
  let world = 0;
  let from: ZoneId = 'street';
  let to: ZoneId = from;
  let blend = 1;
  let reduced = false;
  let run: Run | null = null;
  let best = readBest(storage);
  let milestone = 0;
  let announcement = '';
  const held = new Set<string | number>();

  function start(retry: boolean) {
    held.clear();
    run = createRun(world, width);
    milestone = 0;
    announcement = retry
      ? `Running again. ${INSTRUCTIONS}`
      : `Game mode. ${INSTRUCTIONS} Escape exits.`;
  }

  function configure(game: boolean, reduceMotion: boolean) {
    reduced = reduceMotion;
    if (reduced) blend = 1;
    if (!game || reduced) {
      run = null;
      held.clear();
      announcement = '';
    } else if (!run) start(false);
  }

  function press() {
    if (!run) return;
    if (run.over) start(true);
    else if (jump(run)) play('jump');
  }

  function duck(source: string | number, down: boolean) {
    if (!run || run.over) return;
    if (down) held.add(source);
    else held.delete(source);
    run.duckHeld = held.size > 0;
  }

  function releaseInputs() {
    held.clear();
    if (run && !run.over) run.duckHeld = false;
  }

  function advanceRun(run: Run, dt: number) {
    if (run.over) return runScore(run);
    stepRun(run, dt, width);
    const score = runScore(run);
    world = run.x - playerX(width);
    if (run.over) {
      if (score > best) {
        best = score;
        writeBest(storage, best);
      }
      play('hit');
      announcement = `Game over. Score ${score}. Best ${best}. Press Space or tap to retry.`;
    } else if (score >= milestone + 100) {
      milestone = Math.floor(score / 100) * 100;
      play('milestone');
    }
    return score;
  }

  function advance(dt: number) {
    blend = Math.min(1, blend + dt / BLEND_MS);
    const score = run ? advanceRun(run, dt) : 0;
    if (!run && !reduced) world += IDLE_SPEED * dt;

    return {
      world,
      from,
      to,
      blend,
      reduced,
      announcement,
      moving: !reduced && !run?.over,
      game: run && {
        lift: run.y,
        ducking: isDucking(run),
        hazards: run.hazards,
        over: run.over,
        score,
        best: Math.max(best, score),
        milestone,
      },
    };
  }

  return {
    configure,
    advance,
    press,
    duck,
    releaseInputs,
    get inGame() {
      return run !== null;
    },
    resize(nextWidth: number) {
      width = nextWidth;
      if (run) world = run.x - playerX(width);
    },
    scroll(delta: number) {
      if (!run && !reduced) world += Math.abs(delta) / SCROLL_FACTOR;
    },
    setZone(zone: ZoneId) {
      if (zone === to) return;
      from = to;
      to = zone;
      blend = reduced ? 1 : 0;
    },
  };
}

export type WorldSession = ReturnType<typeof createWorldSession>;
export type WorldFrame = ReturnType<WorldSession['advance']>;
