import { describe, expect, it } from 'vitest';
import { computeCabinetGeometry } from './cabinet-geometry';
import { buildCabinetLayer } from './cabinet-layer';
import { buildPathMask } from './screen-paths';
import { SCREEN_SPRITES } from './screen-sprites';
import { composeTitleFrame } from './title-frame';

describe('composeTitleFrame', () => {
  const g = computeCabinetGeometry(1440, 900);
  const layer = buildCabinetLayer(g);
  const path = buildPathMask(g, layer.region);

  it('draws the same reduced-motion frame across timestamps and knob hits', () => {
    const first = new Uint32Array(layer.pixels.length);
    const second = new Uint32Array(layer.pixels.length);
    composeTitleFrame(first, layer, path, g, 0, true, [0, 0]);
    composeTitleFrame(second, layer, path, g, 5000, true, [4950, 4900]);
    expect(second).toEqual(first);
  });

  it('animates the pulse and sprites with both knobs at rest', () => {
    const first = new Uint32Array(layer.pixels.length);
    const second = new Uint32Array(layer.pixels.length);
    const idleHits = [-Infinity, -Infinity] as const;
    composeTitleFrame(first, layer, path, g, 0, false, idleHits);
    composeTitleFrame(second, layer, path, g, 1000, false, idleHits);

    const { W, S } = g;
    const spritePixels = new Set<number>();
    for (const { map, u, v } of SCREEN_SPRITES) {
      const ox = Math.round(S.x0 + u * (S.x1 - S.x0));
      const oy = Math.round(S.y0 + v * (S.y1 - S.y0));
      for (const rows of map) {
        rows.forEach((row, y) => {
          for (let x = 0; x < row.length; x++) {
            const i = (oy + y) * W + ox + x;
            if (row[x] !== '.' && layer.region[i] === 3) spritePixels.add(i);
          }
        });
      }
    }

    const pathPixels = new Set(path.idx);
    expect(
      path.idx.some((i) => first[i] !== second[i] && !spritePixels.has(i)),
    ).toBe(true);
    expect(
      first.every(
        (color, i) =>
          color === second[i] || pathPixels.has(i) || spritePixels.has(i),
      ),
    ).toBe(true);
  });
});
