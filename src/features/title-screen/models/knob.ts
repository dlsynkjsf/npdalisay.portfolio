import { PK, dith, mix } from '@/src/shared/models/pixel';
import type { CabinetGeometry, Knob } from './cabinet-geometry';

const L = (() => {
  const v = [-0.55, -0.68, 0.5];
  const magnitude = Math.hypot(...v);
  return v.map((c) => c / magnitude);
})();

export function knobSquash(dtMs: number, reduced: boolean): number {
  return !reduced && dtMs < 700
    ? 1 - 0.16 * Math.sin(dtMs * 0.028) * Math.exp(-dtMs / 220)
    : 1;
}

export function drawKnob(
  out: Uint32Array,
  { W, H }: CabinetGeometry,
  k: Knob,
  squash: number,
): void {
  const r = k.r;
  const ry = r * squash;

  // Dither the shadow beneath the sphere.
  for (let y = -2; y <= Math.ceil(r * 0.35); y++) {
    for (let x = -r; x <= r; x++) {
      const px = k.x + x + 2;
      const py = Math.round(k.y + ry * 0.85) + y;
      if (
        (x / r) ** 2 + (y / (r * 0.35)) ** 2 <= 1 &&
        px >= 0 &&
        py >= 0 &&
        px < W &&
        py < H &&
        dith(px, py, 0.55)
      ) {
        out[py * W + px] = PK.ink;
      }
    }
  }

  const inside = (x: number, y: number) => (x / r) ** 2 + (y / ry) ** 2 <= 1;
  for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) {
    for (let x = -r; x <= r; x++) {
      if (!inside(x, y)) continue;
      const px = k.x + x;
      const py = Math.round(k.y + (r - ry)) + y;
      if (px < 0 || py < 0 || px >= W || py >= H) continue;
      const nx = x / r;
      const ny = y / ry;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const light = nx * L[0] + ny * L[1] + nz * L[2];
      let color;
      if (
        !inside(x - 1, y) ||
        !inside(x + 1, y) ||
        !inside(x, y - 1) ||
        !inside(x, y + 1)
      )
        color = PK.ink;
      else if (light > 0.93) color = PK.raised;
      else if (light > 0.72)
        color = mix(px, py, PK.ox, PK.oxs, (light - 0.72) / 0.21);
      else if (light > 0.42)
        color = mix(px, py, PK.oxd, PK.ox, (light - 0.42) / 0.3);
      else if (light > 0.12)
        color = mix(px, py, PK.oxdeep, PK.oxd, (light - 0.12) / 0.3);
      else color = mix(px, py, PK.ink, PK.oxdeep, 0.5);
      out[py * W + px] = color;
    }
  }
}
