import { describe, expect, it } from 'vitest';
import {
  HAZARDS,
  HAZARD_KINDS,
  decorLift,
  hazardsIn,
  createHazard,
  playerX,
} from './hazards';
import {
  AIRTIME,
  RUN,
  createRun,
  hitsHazard,
  isDucking,
  jump,
  runScore,
  stepRun,
} from './run';

const width = 480;

describe('run physics', () => {
  it('jumps only from the ground and ducks on landing if still held', () => {
    const run = createRun(0, width);
    expect(jump(run)).toBe(true);
    expect(jump(run)).toBe(false);
    stepRun(run, 160, width);
    run.duckHeld = true;
    expect(isDucking(run)).toBe(false);
    expect(jump(run)).toBe(false);
    stepRun(run, 300, width);
    expect(isDucking(run)).toBe(true);
    expect(jump(run)).toBe(false);
    run.duckHeld = false;
    expect(jump(run)).toBe(true);
  });

  it('uses real time for the initial speed, ramp and clear opening', () => {
    const run = createRun(0, width);
    expect(run.vx * 1000).toBeCloseTo((360 * 26) / 47);
    stepRun(run, 2990, width);
    expect(run.hazards).toHaveLength(0);
    stepRun(run, 20, width);
    expect(run.hazards).toHaveLength(1);
    expect(run.hazards[0].x - run.x + playerX(width)).toBeCloseTo(width - 2, 0);
    expect(run.vx).toBeCloseTo((6.1806 * 0.06 * 26) / 47, 6);
  });

  it('stops on impact, even for a long frame, and scores from the start line', () => {
    const run = createRun(80, width);
    stepRun(run, 6000, width);
    expect(run.over).toBe(true);
    const x = run.x;
    stepRun(run, 500, width);
    expect(run.x).toBe(x);
    expect(runScore(run)).toBe(Math.floor((x - 80 - playerX(width)) / 8));
    expect(jump(run)).toBe(false);
  });
});

describe('hazards', () => {
  it('save zone decoration has none', () => {
    expect(hazardsIn(0, 4000, () => HAZARD_KINDS.save)).toEqual([]);
  });

  it('every sprite is rectangular', () => {
    for (const h of Object.values(HAZARDS))
      expect(new Set(h.rows.map((r) => r.length)).size).toBe(1);
  });

  it('only a duck clears a drone, and only a jump clears ground hazards across terrain heights', () => {
    const run = createRun(0, width);
    for (let x = 0; x < 400; x += 3) {
      run.x = x;
      for (const kind of ['drone', 'bug', 'cone', 'error']) {
        run.hazards = [createHazard(x + 4, kind)];
        run.y = 0;
        run.duckHeld = false;
        expect(hitsHazard(run)).toBe(true);
        run.duckHeld = true;
        expect(hitsHazard(run)).toBe(kind !== 'drone');
        run.y = RUN.jumpVelocity ** 2 / (2 * RUN.gravity);
        expect(hitsHazard(run)).toBe(kind === 'drone');
      }
    }
  });

  it('decoration Niko lifts over hazards he meets', () => {
    const [o] = hazardsIn(0, 4000, () => HAZARD_KINDS.street);
    expect(decorLift([o], o.x - 4)).toBeGreaterThan(o.h - 3);
    expect(decorLift([o], o.x - 200)).toBe(0);
  });
});

describe('game spacing', () => {
  it('keeps the same opening course and pace across frame rates', () => {
    const opening = (ms: number) => {
      const run = createRun(24, width);
      for (let elapsed = 0; elapsed < 4600; elapsed += ms)
        stepRun(run, ms, width);
      expect(run.over).toBe(false);
      expect(run.hazards.length).toBeGreaterThan(1);
      return { x: Math.round(run.x), hazards: run.hazards };
    };
    expect(opening(40)).toEqual(opening(8));
  });

  it.each([180, 195, 480])(
    'clears mixed courses at %i art pixels wide through top speed',
    (w) => {
      for (const seed of [0, 60, 275, 946]) {
        const run = createRun(seed, w);
        const course: string[] = [];
        for (let t = 0; t < 150000 && !run.over; t += 16) {
          const next = run.hazards.find(
            (o) => o.x + o.w > Math.floor(run.x) + 4,
          );
          const react = next && next.x - (run.x + 14) < run.vx * 150;
          run.duckHeld = Boolean(react && next.kind === 'drone');
          if (react && !run.duckHeld) jump(run);
          stepRun(run, 16, w);
          if (run.spawned > course.length) {
            const obstacle = run.hazards.at(-1)!;
            course.push(obstacle.kind);
            expect(run.nextX - obstacle.x).toBeGreaterThan(run.vx * AIRTIME);
          }
        }
        expect(run.over, JSON.stringify(run)).toBe(false);
        expect(run.vx).toBe(RUN.maxSpeed * run.pace);
        expect(course.slice(0, 3)).not.toContain('drone');
        expect(course[3]).toBe('drone');
        expect(course.filter((k) => k === 'drone').length).toBeGreaterThan(20);
      }
    },
  );
});
