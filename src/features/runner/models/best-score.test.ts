import { describe, expect, it, vi } from 'vitest';
import { BEST_SCORE_KEY, readBest, writeBest } from './best-score';

describe('runner best score', () => {
  it('defaults to 0', () => {
    expect(readBest()).toBe(0);
    expect(readBest({ getItem: () => null })).toBe(0);
    expect(() => writeBest(undefined, 50)).not.toThrow();
  });

  it.each(['abc', '3laps', '4.5', '-7', '1e3', 'Infinity', '9007199254740992'])(
    'ignores junk (%s)',
    (value) => {
      expect(readBest({ getItem: () => value })).toBe(0);
    },
  );

  it('survives storage errors', () => {
    const unavailable = () => {
      throw new Error('storage unavailable');
    };
    expect(readBest({ getItem: unavailable })).toBe(0);
    expect(() => writeBest({ setItem: unavailable }, 50)).not.toThrow();
  });

  it('round-trips via the arcade runner best key', () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: vi.fn((key: string) => values.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => {
        values.set(key, value);
      }),
    };
    writeBest(storage, 145);
    expect(readBest(storage)).toBe(145);
    expect(BEST_SCORE_KEY).toBe('arcade-runner-best');
    expect(storage.setItem).toHaveBeenCalledWith('arcade-runner-best', '145');
    expect(storage.getItem).toHaveBeenCalledWith('arcade-runner-best');
  });
});
