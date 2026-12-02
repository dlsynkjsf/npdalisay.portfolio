import { NIKO_W } from '@/src/shared/models/niko-sprite';
import { describe, expect, it } from 'vitest';
import {
  createGame,
  GAME,
  gameAvailable,
  keysCaptured,
  minGap,
  stepGame,
  updateGameScroll,
  type GameState,
} from './game';
import { heightAt } from './world';
import { ZONES } from './zone-art';
import type { ZoneId } from '@/lib/portfolio-data';

const idle = { jumpPressed: false, jumpHeld: false };

function jump(held: boolean) {
  let state = stepGame(
    createGame(1),
    10,
    { jumpPressed: true, jumpHeld: held },
    'street',
  );
  let apex = state.y;
  while (!state.grounded && state.x < 150) {
    state = stepGame(
      state,
      10,
      { jumpPressed: false, jumpHeld: held },
      'street',
    );
    apex = Math.max(apex, state.y);
  }
  return { state, apex };
}

function runWithoutSpawning(seed = 1): GameState {
  return { ...createGame(seed), nextSpawn: Infinity };
}

describe('runner game', () => {
  it('jumps from ground, reaches a 10–18 art px apex, and lands', () => {
    const { state, apex } = jump(false);
    expect(apex).toBeGreaterThanOrEqual(10);
    expect(apex).toBeLessThanOrEqual(18);
    expect(state).toMatchObject({
      mode: 'playing',
      grounded: true,
      y: 0,
      vy: 0,
    });
  });

  it('jumps higher when held than when tapped', () => {
    expect(jump(true).apex).toBeGreaterThan(jump(false).apex);
    expect(jump(true).apex).toBeLessThanOrEqual(18);
  });

  it('cannot double jump', () => {
    const airborne = stepGame(
      createGame(1),
      80,
      { ...idle, jumpPressed: true },
      'street',
    );
    expect(airborne.grounded).toBe(false);
    expect(
      stepGame(airborne, 16, { ...idle, jumpPressed: true }, 'street'),
    ).toEqual(stepGame(airborne, 16, idle, 'street'));
  });

  it('ends the game on collision without mutating the input state', () => {
    const state = runWithoutSpawning();
    state.obstacles = [{ x: GAME.NIKO_X + 6, w: 8, h: 6, kind: 'bug' }];
    const before = structuredClone(state);
    const ended = stepGame(state, 16, idle, 'street');
    expect(ended.mode).toBe('over');
    expect(state).toEqual(before);
    expect(stepGame(ended, 100, idle, 'street')).toEqual(ended);
  });

  it('forgives side and top grazes of up to 2 art px', () => {
    const state = runWithoutSpawning();
    const sideX = GAME.NIKO_X + NIKO_W - 2 + GAME.V0;
    const sideGraze = {
      ...state,
      obstacles: [{ x: sideX, w: 8, h: 6, kind: 'bug' }],
    };
    expect(stepGame(sideGraze, 1, idle, 'street').mode).toBe('playing');

    const x = GAME.NIKO_X + 6;
    const rise = heightAt(x + 3) - heightAt(GAME.NIKO_X + NIKO_W / 2);
    const topGraze = {
      ...state,
      y: 5 + rise,
      grounded: false,
      obstacles: [{ x, w: 8, h: 7, kind: 'error' }],
    };
    expect(stepGame(topGraze, 1, idle, 'street').mode).toBe('playing');
  });

  it('ramps to VMAX and stops accelerating', () => {
    const start = runWithoutSpawning();
    const running = stepGame(start, 1000, idle, 'street');
    expect(start.speed).toBe(GAME.V0);
    expect(running.speed).toBeGreaterThan(GAME.V0);
    expect(running.speed).toBeLessThan(GAME.VMAX);
    const capped = stepGame(running, 120_000, idle, 'street');
    expect(capped.speed).toBe(GAME.VMAX);
    expect(stepGame(capped, 1000, idle, 'street').speed).toBe(GAME.VMAX);
  });

  it('scores one point for every ten world pixels', () => {
    const start = { ...runWithoutSpawning(), x: 29 };
    const before = stepGame(start, 1, idle, 'street');
    const after = stepGame(before, 12, idle, 'street');
    expect(before.score).toBe(2);
    expect(after.score).toBe(3);
  });

  it('never spawns gaps below minGap at the current speed', () => {
    let state = { ...createGame(31), speed: GAME.VMAX };
    let gaps = 0;
    for (let t = 0; t < 30_000 && state.mode === 'playing'; t += 16) {
      const last = state.obstacles.at(-1);
      const next = stepGame(state, 16, botInput(state), 'shop');
      const spawned = next.obstacles.at(-1);
      if (last && spawned && spawned.x > last.x) {
        expect(spawned.x - (last.x + last.w)).toBeGreaterThanOrEqual(
          minGap(next.speed),
        );
        gaps++;
      }
      state = next;
    }
    expect(gaps).toBeGreaterThan(10);
  });

  it.each(Object.keys(ZONES) as ZoneId[])(
    'clears every pattern in %s for five seeds',
    (zone) => {
      const kinds = new Set<string>();
      for (const seed of [1, 17, 31, 91, 2048]) {
        let state = createGame(seed);
        for (let t = 0; t < 120_000 && state.mode === 'playing'; t += 16) {
          state = stepGame(state, 16, botInput(state), zone);
          for (const obstacle of state.obstacles) kinds.add(obstacle.kind);
        }
        expect(state.mode, `seed ${seed}, score ${state.score}`).toBe(
          'playing',
        );
        expect(state.score).toBeGreaterThan(1000);
      }
      expect([...kinds].sort()).toEqual(
        [...new Set(ZONES[zone].gameObstacles)].sort(),
      );
    },
  );

  it('captures keys only during the game and its retry screen', () => {
    expect(keysCaptured('decoration')).toBe(false);
    expect(keysCaptured('playing')).toBe(true);
    expect(keysCaptured('over')).toBe(true);
  });

  it('is unavailable under reduced motion', () => {
    expect(gameAvailable(true)).toBe(false);
    expect(gameAvailable(false)).toBe(true);
  });

  it('rebases scroll during the first 700 ms without exiting', () => {
    const first = updateGameScroll(100, 350, 50);
    expect(first).toEqual({ baseline: 350, shouldExit: false });
    expect(updateGameScroll(first.baseline, 800, 699)).toEqual({
      baseline: 800,
      shouldExit: false,
    });
  });

  it('exits only beyond 200 px from the latest baseline once the grace period ends', () => {
    const { baseline } = updateGameScroll(100, 500, 699);
    expect(updateGameScroll(baseline, 501, 700).shouldExit).toBe(false);
    expect(updateGameScroll(baseline, 700, 700).shouldExit).toBe(false);
    expect(updateGameScroll(baseline, 701, 700).shouldExit).toBe(true);
    expect(updateGameScroll(baseline, 299, 800).shouldExit).toBe(true);
  });
});

function botInput(state: GameState) {
  const nikoX = state.x + GAME.NIKO_X;
  const next = state.obstacles.find(
    (obstacle) => obstacle.x + obstacle.w > nikoX,
  );
  const jumpPressed =
    state.grounded && !!next && next.x - nikoX <= state.speed * 180;
  return { jumpPressed, jumpHeld: false };
}
