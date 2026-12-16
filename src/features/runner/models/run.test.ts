import { describe, expect, it } from 'vitest';
import {
  GAME_KINDS,
  HAZARDS,
  HAZARD_KINDS,
  decorLift,
  hazardsIn,
} from './hazards';
import { RUN, createRun, hitsHazard, jump, runScore, stepRun } from './run';

describe('run physics', () => {
  it('jumps only from the ground and lands again', () => {
    const run = createRun(0);
    jump(run);
    expect(run.vy).toBe(RUN.jumpVelocity);
    stepRun(run, 16);
    run.vy = 0.5;
    jump(run);
    expect(run.vy).toBe(0.5);
    for (let i = 0; i < 200; i++) stepRun(run, 16);
    expect(run.y).toBe(0);
    expect(run.vy).toBe(0);
  });

  it('speeds up but never past the cap', () => {
    const run = createRun(0);
    for (let i = 0; i < 100_000; i++) stepRun(run, 48);
    expect(run.vx).toBe(RUN.maxSpeed);
  });

  it('stops when over and scores from the start line', () => {
    const run = createRun(80);
    run.over = true;
    expect(stepRun(run, 16)).toBe(0);
    expect(runScore(run, 80 + 8 * 12)).toBe(12);
    expect(runScore(run, 40)).toBe(0);
  });
});

describe('hazards', () => {
  it('are deterministic and use the asked kinds', () => {
    const a = hazardsIn(0, 4000, () => GAME_KINDS, true);
    expect(a).toEqual(hazardsIn(0, 4000, () => GAME_KINDS, true));
    expect(a.length).toBeGreaterThan(10);
    expect(a.every((o) => GAME_KINDS.includes(o.kind))).toBe(true);
  });

  it('save zone decoration has none', () => {
    expect(hazardsIn(0, 4000, () => HAZARD_KINDS.save, false)).toEqual([]);
  });

  it('every sprite is rectangular', () => {
    for (const h of Object.values(HAZARDS))
      expect(new Set(h.rows.map((r) => r.length)).size).toBe(1);
  });

  it('a grounded runner collides; a high one clears', () => {
    const [o] = hazardsIn(0, 4000, () => GAME_KINDS, true);
    expect(hitsHazard(o.x - 4, 0, [o])).toBe(true);
    expect(hitsHazard(o.x - 4, o.h + 8, [o])).toBe(false);
    expect(hitsHazard(o.x - 60, 0, [o])).toBe(false);
  });

  it('decoration Niko lifts over hazards he meets', () => {
    const [o] = hazardsIn(0, 4000, () => HAZARD_KINDS.street, false);
    expect(decorLift([o], o.x - 4)).toBeGreaterThan(o.h - 3);
    expect(decorLift([o], o.x - 200)).toBe(0);
  });
});
