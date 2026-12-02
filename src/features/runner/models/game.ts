import type { ZoneId } from '@/lib/portfolio-data';
import { NIKO_H, NIKO_W } from '@/src/shared/models/niko-sprite';
import { hash, heightAt } from './world';
import { OBSTACLE_SPRITES, ZONES } from './zone-art';

export type GameMode = 'decoration' | 'playing' | 'over';
export type GameObstacle = { x: number; w: number; h: number; kind: string };
export type GameState = {
  mode: 'playing' | 'over';
  x: number;
  speed: number;
  y: number;
  vy: number;
  grounded: boolean;
  obstacles: GameObstacle[];
  score: number;
  nextSpawn: number;
  seed: number;
};

// Coordinates are in art pixels and time is in milliseconds.
export const GAME = {
  V0: 0.16,
  VMAX: 0.32,
  ACCEL: 0.000004,
  GRAVITY: 0.0008,
  JUMP_V: 0.14,
  HOLD_GRAVITY: 0.0007,
  NIKO_X: 64,
  HIT_INSET: 2 as const,
};

const MAX_STEP_MS = 16;
const LOOK_AHEAD = 640;
const SCROLL_GRACE_MS = 700;
const SCROLL_EXIT_PX = 200;
const HELD_ASCENT_MS = GAME.JUMP_V / GAME.HOLD_GRAVITY;
const HELD_APEX = (GAME.JUMP_V * HELD_ASCENT_MS) / 2;
const FULL_JUMP_MS = HELD_ASCENT_MS + Math.sqrt((2 * HELD_APEX) / GAME.GRAVITY);

/** Leaves room for a full held jump and enough lead-in to jump again. */
export function minGap(speed: number): number {
  const duration = FULL_JUMP_MS + 180 + MAX_STEP_MS;
  const landingSpeed = Math.min(GAME.VMAX, speed + GAME.ACCEL * duration);
  return Math.ceil(landingSpeed * duration);
}

export function keysCaptured(mode: GameMode): boolean {
  return mode === 'playing' || mode === 'over';
}

export function gameAvailable(reduced: boolean): boolean {
  return !reduced;
}

export function updateGameScroll(baseline: number, scrollY: number, elapsedMs: number) {
  if (elapsedMs < SCROLL_GRACE_MS) return { baseline: scrollY, shouldExit: false };
  return { baseline, shouldExit: Math.abs(scrollY - baseline) > SCROLL_EXIT_PX };
}

export function createGame(seed: number): GameState {
  return {
    mode: 'playing',
    x: 0,
    speed: GAME.V0,
    y: 0,
    vy: 0,
    grounded: true,
    obstacles: [],
    score: 0,
    nextSpawn: GAME.NIKO_X + 152,
    seed,
  };
}

function spawnAhead(state: GameState, zone: ZoneId): void {
  if (state.nextSpawn > state.x + GAME.NIKO_X + LOOK_AHEAD) return;

  const kinds = ZONES[zone].gameObstacles;
  state.obstacles = [...state.obstacles];
  while (state.nextSpawn <= state.x + GAME.NIKO_X + LOOK_AHEAD) {
    const kind = kinds[Math.floor(hash(state.seed++) * kinds.length)];
    const { rows } = OBSTACLE_SPRITES[kind];
    const w = rows[0].length;
    state.obstacles.push({ x: state.nextSpawn, w, h: rows.length, kind });
    state.nextSpawn +=
      w + minGap(state.speed) + 28 + Math.floor(hash(state.seed++) * 60);
  }
}

function jumpStep(state: GameState, dt: number, held: boolean): void {
  if (state.grounded) return;
  // The reduced gravity applies only until the apex of a held jump.
  const rising = held
    ? Math.min(dt, Math.max(0, state.vy / GAME.HOLD_GRAVITY))
    : 0;
  const falling = dt - rising;
  state.y += (state.vy - (GAME.HOLD_GRAVITY * rising) / 2) * rising;
  state.vy -= GAME.HOLD_GRAVITY * rising;
  state.y += (state.vy - (GAME.GRAVITY * falling) / 2) * falling;
  state.vy -= GAME.GRAVITY * falling;
  if (state.y <= 0) {
    state.y = 0;
    state.vy = 0;
    state.grounded = true;
  }
}

function hitsObstacle(state: GameState, obstacle: GameObstacle): boolean {
  const left = state.x + GAME.NIKO_X;
  const inset = GAME.HIT_INSET;
  if (
    left + NIKO_W - inset <= obstacle.x + inset ||
    left + inset >= obstacle.x + obstacle.w - inset
  )
    return false;

  const feet = heightAt(left + NIKO_W / 2) + state.y;
  const ground = heightAt(obstacle.x + 3);
  return (
    feet + inset < ground + obstacle.h - inset &&
    feet + NIKO_H - inset > ground + inset
  );
}

export function stepGame(
  s: GameState,
  dtMs: number,
  input: { jumpPressed: boolean; jumpHeld: boolean },
  zone: ZoneId,
): GameState {
  const state = { ...s };
  if (state.mode === 'over' || !Number.isFinite(dtMs) || dtMs <= 0)
    return state;

  if (input.jumpPressed && state.grounded) {
    state.grounded = false;
    state.vy = GAME.JUMP_V;
  }

  for (
    let remaining = dtMs;
    remaining > 0 && state.mode === 'playing';
    remaining -= MAX_STEP_MS
  ) {
    const dt = Math.min(remaining, MAX_STEP_MS);
    const speed = Math.min(GAME.VMAX, state.speed + GAME.ACCEL * dt);
    state.x += ((state.speed + speed) / 2) * dt;
    state.speed = speed;
    jumpStep(state, dt, input.jumpHeld);
    spawnAhead(state, zone);

    const first = state.obstacles[0];
    if (first && first.x + first.w <= state.x) {
      state.obstacles = state.obstacles.filter(
        (obstacle) => obstacle.x + obstacle.w > state.x,
      );
    }
    if (state.obstacles.some((obstacle) => hitsObstacle(state, obstacle)))
      state.mode = 'over';
  }
  state.score = Math.floor(state.x / 10);
  return state;
}
