import { expect, it } from 'vitest';
import { computeCabinetGeometry } from './cabinet-geometry';
import { buildCabinetLayer } from './cabinet-layer';
import { buildPathMask } from './screen-paths';

it('stores a compact path mask entirely on the glass', () => {
  const g = computeCabinetGeometry(1440, 900);
  const { region } = buildCabinetLayer(g);
  const { idx, kind, s } = buildPathMask(g, region);

  expect(idx.length).toBeGreaterThan(500);
  expect(kind).toHaveLength(idx.length);
  expect(s).toHaveLength(idx.length);
  expect(idx.every((pixel) => region[pixel] === 3)).toBe(true);
  expect(kind.every((value) => value === 1 || value === 2)).toBe(true);
});
