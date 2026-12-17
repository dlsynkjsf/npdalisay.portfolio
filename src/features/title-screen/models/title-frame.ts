import { PK, frac } from '@/src/shared/models/pixel';
import type { CabinetGeometry } from './cabinet-geometry';
import type { CabinetLayer } from './cabinet-layer';
import { drawKnob, knobSquash } from './knob';
import type { PathMask } from './screen-paths';
import { drawSprites } from './screen-sprites';

export function composeTitleFrame(
  out: Uint32Array,
  layer: CabinetLayer,
  { idx, kind, s }: PathMask,
  g: CabinetGeometry,
  t: number,
  reduced: boolean,
  knobHits: readonly [number, number],
): void {
  out.set(layer.pixels);

  for (let n = 0; n < idx.length; n++) {
    const j = idx[n];
    const x = j % g.W;
    const y = Math.floor(j / g.W);
    const pulse = !reduced && frac(s[n] / 120 - t * 0.00032) < 0.08;
    if (kind[n] === 1 || ((x + y) & 1) === 0) out[j] = pulse ? PK.ox : PK.oxd;
    else out[j] = pulse ? PK.oxs : PK.pdeep;
  }

  drawSprites(out, layer.region, g, t, reduced);
  for (let i = 0; i < g.knobs.length; i++) {
    drawKnob(out, g, g.knobs[i], knobSquash(t - knobHits[i], reduced));
  }
}
