import { heightAt } from './world';
import type { Hz } from './hazards';

/** One runner-game attempt. `y` is Niko's lift above the ground in art px. */
export type Run = {
  vx: number;
  y: number;
  vy: number;
  start: number;
  over: boolean;
};

export const RUN = {
  startSpeed: 0.17,
  maxSpeed: 0.3,
  accel: 0.000003,
  gravity: 0.0009,
  jumpVelocity: 0.2,
  /** Hazards spawn this far past Niko's start so the first jump is never instant. */
  graceDistance: 160,
} as const;

export function createRun(start: number): Run {
  return { vx: RUN.startSpeed, y: 0, vy: 0, start, over: false };
}

export function canJump(run: Run): boolean {
  return !run.over && run.y <= 0.01;
}

export function jump(run: Run): void {
  if (canJump(run)) run.vy = RUN.jumpVelocity;
}

/** Advances physics by `dt` ms and returns the world distance covered. */
export function stepRun(run: Run, dt: number): number {
  if (run.over) return 0;
  const distance = run.vx * dt;
  run.vx = Math.min(RUN.maxSpeed, run.vx + RUN.accel * dt);
  run.vy -= RUN.gravity * dt;
  run.y = Math.max(0, run.y + run.vy * dt);
  if (run.y === 0 && run.vy < 0) run.vy = 0;
  return distance;
}

export function runScore(run: Run, world: number): number {
  return Math.max(0, Math.floor((world - run.start) / 8));
}

/** Niko's foot box spans x+4..x+14 of his sprite; hazards keep a 1 px forgiving edge. */
export function hitsHazard(
  nikoWorldX: number,
  lift: number,
  hazards: readonly Hz[],
): boolean {
  return hazards.some(
    (o) =>
      nikoWorldX + 4 < o.x + o.w - 1 &&
      nikoWorldX + 14 > o.x + 1 &&
      lift < o.h + heightAt(o.x + 3) - 3,
  );
}
