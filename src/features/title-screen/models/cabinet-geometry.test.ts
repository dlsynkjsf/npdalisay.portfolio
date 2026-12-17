import { describe, expect, it } from 'vitest';
import type { Rect } from '@/src/shared/models/pixel';
import { computeCabinetGeometry } from './cabinet-geometry';

function isStrictlyInside(inner: Rect, outer: Rect): boolean {
  return (
    inner.x0 > outer.x0 &&
    inner.y0 > outer.y0 &&
    inner.x1 < outer.x1 &&
    inner.y1 < outer.y1
  );
}

describe('computeCabinetGeometry', () => {
  it('nests the screen, bezel, and frame at desktop size', () => {
    const g = computeCabinetGeometry(1440, 900);
    expect(g).toMatchObject({ P: 4, W: 360, H: 225, portrait: false });
    expect(isStrictlyInside(g.S, g.B)).toBe(true);
    expect(isStrictlyInside(g.B, g.F)).toBe(true);
  });

  it('places both knobs below the frame on a phone', () => {
    const g = computeCabinetGeometry(390, 844);
    expect(g).toMatchObject({ P: 3, portrait: true });
    for (const knob of g.knobs) expect(knob.y).toBeGreaterThan(g.F.y1);
  });

  it('uses six CSS pixels per art pixel on a wide desktop', () => {
    expect(computeCabinetGeometry(2560, 1440).P).toBe(6);
  });

  it.each([
    [390, 844, 0.6],
    [1440, 900, 0.65],
  ])(
    'at %i×%i, the screen covers at least %f of the canvas width',
    (w, h, coverage) => {
      const { S, W } = computeCabinetGeometry(w, h);
      expect((S.x1 - S.x0) / W).toBeGreaterThanOrEqual(coverage);
    },
  );
});
