import { PK, clamp, inRoundRect, mix } from '@/src/shared/models/pixel';
import type { CabinetGeometry } from './cabinet-geometry';

export type CabinetLayer = { region: Uint8Array; pixels: Uint32Array };

const RIB_DEPTHS = [0.3, 0.58, 0.8];

function isRib(depth: number, length: number): boolean {
  const position = Math.floor(depth * length);
  return RIB_DEPTHS.some((rib) => position === Math.floor(rib * length));
}

function roomColor(x: number, y: number, { W, H, F }: CabinetGeometry): number {
  if (y < F.y0) {
    const left = (F.x0 * y) / F.y0;
    const right = W - ((W - F.x1) * y) / F.y0;
    if (x >= left && x <= right) {
      const depth = y / F.y0;
      if (isRib(depth, F.y0)) return PK.bgdeep;
      if (depth < 0.18) return mix(x, y, PK.bgd, PK.bgdeep, 0.5);
      return mix(x, y, PK.bg, PK.bgd, 0.15 + Math.pow(1 - depth, 1.4) * 0.6);
    }
  } else if (y >= F.y1) {
    const t = (H - 1 - y) / (H - 1 - F.y1);
    const left = F.x0 * t;
    const right = W - (W - F.x1) * t;
    if (x >= left && x <= right) {
      const length = H - F.y1;
      const depth = 1 - (y - F.y1) / length;
      if (depth > 0.74 && depth <= 0.84) return mix(x, y, PK.ox, PK.oxd, 0.25);
      if (depth > 0.84) return mix(x, y, PK.oxs, PK.ox, 0.3);
      if (isRib(depth, length)) return PK.bgdeep;
      return mix(x, y, PK.bg, PK.bgd, 0.2 + Math.pow(1 - depth, 1.3) * 0.55);
    }
  }

  const left = x < F.x0;
  const length = left ? F.x0 : W - F.x1;
  const depth = (left ? x : W - 1 - x) / length;
  if (depth > 0.9) return mix(x, y, PK.oxd, PK.ox, 0.35);
  if (isRib(depth, length)) return PK.oxdeep;
  return mix(x, y, PK.oxd, PK.oxdeep, 0.12 + Math.pow(1 - depth, 1.2) * 0.6);
}

export function buildCabinetLayer(g: CabinetGeometry): CabinetLayer {
  const { W, H, S, B, F, rS, rB, rF } = g;
  const region = new Uint8Array(W * H);
  const pixels = new Uint32Array(W * H);
  const screenWidth = S.x1 - S.x0;
  const screenHeight = S.y1 - S.y0;
  const centerX = (S.x0 + S.x1) / 2;
  const centerY = (S.y0 + S.y1) / 2;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let color;
      if (inRoundRect(x, y, S, rS)) {
        region[i] = 3;
        const nx = (x - centerX) / (screenWidth / 2);
        const ny = (y - centerY) / (screenHeight / 2);
        const d = Math.pow(nx ** 4 + ny ** 4, 0.25);
        const level = 0.07 + clamp((d - 0.62) / 0.38, 0, 1) * 0.55;
        color = mix(x, y, PK.paper, PK.pdeep, level);
        if (d > 0.9)
          color = mix(x, y, color, PK.oxs, clamp((d - 0.9) / 0.1, 0, 1) * 0.35);
      } else if (inRoundRect(x, y, B, rB)) {
        region[i] = 2;
        const top = (S.y0 - y) / (S.y0 - B.y0);
        const bottom = (y - (S.y1 - 1)) / (B.y1 - S.y1);
        const left = (S.x0 - x) / (S.x0 - B.x0);
        const right = (x - (S.x1 - 1)) / (B.x1 - S.x1);
        const slope = Math.max(top, bottom, left, right);
        // Inner lip next to the glass.
        if (slope < 0.22) color = slope === top ? PK.raised : PK.oxs;
        else if (slope === top)
          color = mix(x, y, PK.oxs, PK.ox, 0.3 + top * 0.25);
        else if (slope === bottom)
          color = mix(x, y, PK.oxd, PK.oxdeep, 0.2 + bottom * 0.3);
        else if (slope === left)
          color = mix(x, y, PK.ox, PK.oxs, 0.25 - left * 0.15);
        else color = mix(x, y, PK.ox, PK.oxd, 0.3 + right * 0.2);
      } else if (inRoundRect(x, y, F, rF)) {
        region[i] = 1;
        color = PK.ox;
        if (y < B.y0) color = mix(x, y, PK.ox, PK.oxs, 0.45);
        else if (y >= B.y1) color = mix(x, y, PK.ox, PK.oxd, 0.5);
        else if (x >= B.x1) color = mix(x, y, PK.ox, PK.oxd, 0.2);
      } else {
        color = roomColor(x, y, g);
      }
      pixels[i] = color;
    }
  }

  // Outline the outside of each nested shape and add a second line around the glass.
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const inner = region[i] + 1;
      if (
        region[i - 1] === inner ||
        region[i + 1] === inner ||
        region[i - W] === inner ||
        region[i + W] === inner
      )
        pixels[i] = PK.ink;
      if (
        region[i] === 2 &&
        (region[i - 2] === 3 ||
          region[i + 2] === 3 ||
          region[i - 2 * W] === 3 ||
          region[i + 2 * W] === 3)
      )
        pixels[i] = PK.ink;
    }
  }

  // Perspective seams from the canvas corners to the frame corners.
  const seam = (x0: number, y0: number, x1: number, y1: number) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + ((x1 - x0) * k) / n);
      const y = Math.round(y0 + ((y1 - y0) * k) / n);
      if (x >= 0 && y >= 0 && x < W && y < H && region[y * W + x] === 0) {
        pixels[y * W + x] = PK.ink;
      }
    }
  };
  seam(0, 0, F.x0 + rF * 0.3, F.y0 + rF * 0.3);
  seam(W - 1, 0, F.x1 - 1 - rF * 0.3, F.y0 + rF * 0.3);
  seam(0, H - 1, F.x0 + rF * 0.3, F.y1 - 1 - rF * 0.3);
  seam(W - 1, H - 1, F.x1 - 1 - rF * 0.3, F.y1 - 1 - rF * 0.3);

  return { region, pixels };
}
