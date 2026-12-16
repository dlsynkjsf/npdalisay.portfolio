import { describe, expect, it } from 'vitest';
import { heightAt } from './world';

describe('terrain', () => {
  it('heightAt stays within -2..2 and steps by at most 1 between neighbors', () => {
    let previous = heightAt(0);
    for (let x = 0; x <= 20000; x++) {
      const h = heightAt(x);
      expect(Math.abs(h)).toBeLessThanOrEqual(2);
      expect(Math.abs(h - previous)).toBeLessThanOrEqual(1);
      previous = h;
    }
  });
});
