import { describe, expect, it } from 'vitest';
import { PK } from '@/src/shared/models/pixel';
import { computeCabinetGeometry } from './cabinet-geometry';
import { buildCabinetLayer } from './cabinet-layer';

describe('buildCabinetLayer', () => {
  const g = computeCabinetGeometry(1440, 900);
  const { S, W } = g;
  const centerX = Math.round((S.x0 + S.x1) / 2);

  it('maps nested screen, bezel, and room regions', () => {
    const { region } = buildCabinetLayer(g);
    const centerY = Math.round((S.y0 + S.y1) / 2);
    expect(region[centerY * W + centerX]).toBe(3);
    expect(region[0]).toBe(0);
    expect(region[(S.y0 - 1) * W + centerX]).toBe(2);
  });

  it('outlines the glass with two ink pixels', () => {
    const { pixels } = buildCabinetLayer(g);
    for (const distance of [1, 2]) {
      expect(pixels[(S.y0 - distance) * W + centerX]).toBe(PK.ink >>> 0);
    }
  });

  it('uses only the approved paper and oxide-soft tones on the glass', () => {
    const { region, pixels } = buildCabinetLayer(g);
    const tones = [PK.paper, PK.pdeep, PK.oxs].map((color) => color >>> 0);
    expect(
      pixels.every((color, i) => region[i] !== 3 || tones.includes(color)),
    ).toBe(true);
  });

  it('builds the same layer for the same geometry', () => {
    expect(buildCabinetLayer(g)).toEqual(buildCabinetLayer(g));
  });
});
