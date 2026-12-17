import { hash } from '@/src/shared/models/hash';
import { DUCK_H, NIKO_H } from '@/src/shared/models/niko-sprite';
import { playerX, createHazard, type PlacedHazard } from './hazards';
import { heightAt } from './world';

// Normal-mode timing from Chromium's dino_game/offline.ts, converted from
// 60 Hz reference frames to milliseconds and scaled to Niko's height.
const FRAME_RATE = 60 / 1000;
const SCALE = NIKO_H / 47;
export const RUN = {
  startSpeed: 6 * FRAME_RATE * SCALE,
  maxSpeed: 13 * FRAME_RATE * SCALE,
  accel: 0.001 * FRAME_RATE ** 2 * SCALE,
  clearMs: 3000,
  gravity: 0.0009,
  jumpVelocity: 0.2,
} as const;
export const AIRTIME = (2 * RUN.jumpVelocity) / RUN.gravity;
const groundKinds = ['bug', 'error', 'cone'];

/** x is the world coordinate of the sprite's left edge. y is lift above the terrain. */
export type Run = {
  start: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  pace: number;
  duckHeld: boolean;
  over: boolean;
  hazards: PlacedHazard[];
  nextX: number;
  spawned: number;
  lastDrone: number;
};

export function createRun(world: number, width: number): Run {
  const start = world + playerX(width);
  const runway = width - playerX(width);
  // Preserve reaction time on narrow phones while keeping the same acceleration duration.
  const pace = Math.min(1, Math.max(0.75, runway / 200));
  const clearDistance =
    RUN.clearMs * (RUN.startSpeed + (RUN.accel * RUN.clearMs) / 2);
  return {
    start,
    x: start,
    y: 0,
    vx: RUN.startSpeed * pace,
    vy: 0,
    pace,
    duckHeld: false,
    over: false,
    hazards: [],
    nextX: Math.round(start + runway + clearDistance * pace),
    spawned: 0,
    lastDrone: -1,
  };
}

export function isDucking(run: Run): boolean {
  return run.duckHeld && run.y === 0 && run.vy === 0;
}

export function jump(run: Run): boolean {
  if (run.over || run.duckHeld || run.y > 0 || run.vy !== 0) return false;
  run.vy = RUN.jumpVelocity;
  return true;
}

/** Chromium-style width-dependent trailing gap with up to 50% variation.
 * Leave enough time to land on our uneven terrain even at maximum speed. */
function spawn(run: Run) {
  const i = run.spawned++;
  const seed = Math.round(run.start);
  const sinceDrone = i - run.lastDrone;
  const drone =
    i === 3 ||
    (i > 3 &&
      sinceDrone >= 2 &&
      (sinceDrone >= 6 || hash(seed + i * 31) < 0.3));
  if (drone) run.lastDrone = i;
  const kind = drone
    ? 'drone'
    : groundKinds[Math.floor(hash(seed + i * 19) * groundKinds.length)];
  const obstacle = createHazard(run.nextX, kind);
  run.hazards.push(obstacle);

  const speed = run.vx / (FRAME_RATE * SCALE * run.pace);
  const gap = obstacle.w * speed + (drone ? 150 : 120) * 0.6 * SCALE;
  const jitter = 1 + hash(seed * 7 + i * 17) * 0.5;
  const spacing = (obstacle.w + gap * jitter) * run.pace;
  run.nextX += Math.ceil(Math.max(spacing, run.vx * (AIRTIME + 65)));
}

export function hitsHazard(run: Run): boolean {
  const x = Math.floor(run.x);
  const feet = heightAt(x + 9) + run.y;
  const head = feet + (isDucking(run) ? DUCK_H : NIKO_H);
  return run.hazards.some(
    (o) =>
      x + 4 < o.x + o.w - 1 &&
      x + 14 > o.x + 1 &&
      feet < o.bottom + o.h - 2 &&
      head > o.bottom + 1,
  );
}

/** Substep long frames so a fast hazard can't pass through Niko between draws. */
export function stepRun(run: Run, dt: number, width: number): void {
  const left = playerX(width);
  while (dt > 0 && !run.over) {
    const ms = Math.min(dt, 1000 / 60);
    dt -= ms;
    const vx = Math.min(
      RUN.maxSpeed * run.pace,
      run.vx + RUN.accel * run.pace * ms,
    );
    run.x += ((run.vx + vx) * ms) / 2;
    run.vx = vx;
    run.y = Math.max(0, run.y + run.vy * ms - (RUN.gravity * ms * ms) / 2);
    run.vy = run.y === 0 ? 0 : run.vy - RUN.gravity * ms;
    while (run.nextX <= run.x + width - left) spawn(run);
    const first = run.hazards[0];
    if (first && first.x + first.w < run.x - left) run.hazards.shift();
    run.over = hitsHazard(run);
  }
}

export function runScore(run: Run): number {
  return Math.floor((run.x - run.start) / 8);
}
