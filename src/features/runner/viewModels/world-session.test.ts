import { expect, it, vi } from 'vitest';
import { BEST_SCORE_KEY } from '../models/best-score';
import { createWorldSession } from './world-session';

function setup(best = 0) {
  const play = vi.fn();
  const storage = { getItem: () => String(best), setItem: vi.fn() };
  const session = createWorldSession(play, storage);
  session.resize(480);
  return { session, play, storage };
}

it('announces a collision and saves a new best once, then retries at the same position', () => {
  const { session, play, storage } = setup();
  session.configure(true, false);
  const hit = session.advance(6000);
  expect(hit.game?.over).toBe(true);
  expect(hit.moving).toBe(false);
  expect(hit.announcement).toContain('Game over');
  const score = hit.game!.score;
  expect(score).toBeGreaterThan(100);
  expect(session.advance(500).world).toBe(hit.world);
  expect(storage.setItem).toHaveBeenCalledExactlyOnceWith(
    BEST_SCORE_KEY,
    String(score),
  );
  expect(play).toHaveBeenCalledExactlyOnceWith('hit');
  session.press();
  const retry = session.advance(0);
  expect(retry.world).toBe(hit.world);
  expect(retry.game).toMatchObject({
    score: 0,
    best: score,
    over: false,
    milestone: 0,
    ducking: false,
  });
  expect(retry.announcement).toContain('Running again');
});

it('plays each milestone once and preserves a higher stored score', () => {
  const { session, play, storage } = setup(500);
  session.configure(true, false);
  expect(session.advance(4100).game?.milestone).toBe(100);
  session.advance(32);
  expect(play).toHaveBeenCalledExactlyOnceWith('milestone');
  expect(session.advance(2000).game?.best).toBe(500);
  expect(storage.setItem).not.toHaveBeenCalled();
});

it('keeps ducking until all inputs are released and ignores invalid jumps', () => {
  const { session, play } = setup();
  session.configure(true, false);
  session.duck(1, true);
  session.duck('ArrowDown', true);
  session.duck(1, false);
  expect(session.advance(16).game?.ducking).toBe(true);
  session.press();
  expect(play).not.toHaveBeenCalled();
  session.releaseInputs();
  session.press();
  session.press();
  expect(session.advance(16).game?.lift).toBeGreaterThan(0);
  expect(play).toHaveBeenCalledExactlyOnceWith('jump');
});

it('ignores scroll during play and keeps the score when the viewport changes', () => {
  const { session } = setup();
  session.scroll(-16);
  expect(session.advance(0).world).toBe(10);
  session.configure(true, false);
  const start = session.advance(500);
  session.scroll(200);
  expect(session.advance(0).world).toBe(start.world);
  session.resize(195);
  expect(session.advance(0).game?.score).toBe(start.game?.score);
  session.configure(false, false);
  expect(session.advance(16)).toMatchObject({
    game: null,
    announcement: '',
    moving: true,
  });
});

it('ends play and settles zone transitions immediately when motion is reduced', () => {
  const { session } = setup();
  session.setZone('shop');
  expect(session.advance(400).blend).toBe(0.5);
  session.configure(true, false);
  session.configure(true, true);
  const still = session.advance(16);
  expect(still).toMatchObject({
    game: null,
    moving: false,
    blend: 1,
    to: 'shop',
  });
  session.press();
  session.scroll(100);
  session.setZone('campus');
  expect(session.advance(500)).toMatchObject({
    world: still.world,
    blend: 1,
    to: 'campus',
  });
});
