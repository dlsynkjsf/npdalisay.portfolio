import { describe, expect, it } from 'vitest';
import { wipeOrder, WIPE_COLS, WIPE_ROWS } from './wipe';

function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

describe('wipeOrder', () => {
  it('returns a permutation of 0 through 159', () => {
    const order = wipeOrder(WIPE_COLS * WIPE_ROWS);
    expect(order.sort((a, b) => a - b)).toEqual(
      Array.from({ length: 160 }, (_, i) => i),
    );
  });

  it('is deterministic with a seeded random source', () => {
    const first = wipeOrder(160, seededRandom(7));
    expect(wipeOrder(160, seededRandom(7))).toEqual(first);
    expect(wipeOrder(160, seededRandom(8))).not.toEqual(first);
  });
});
