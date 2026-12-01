import { grow, type Rect } from '@/src/shared/models/pixel';

export type Knob = { x: number; y: number; r: number };

export type CabinetGeometry = {
  P: number;
  W: number;
  H: number;
  portrait: boolean;
  S: Rect;
  B: Rect;
  F: Rect;
  rS: number;
  rB: number;
  rF: number;
  bz: number;
  fr: number;
  knobs: [Knob, Knob];
};

export function computeCabinetGeometry(
  viewportWidth: number,
  viewportHeight: number,
): CabinetGeometry {
  const P = viewportWidth >= 2000 ? 6 : viewportWidth >= 1000 ? 4 : 3;
  const W = Math.ceil(viewportWidth / P);
  const H = Math.ceil(viewportHeight / P);
  const portrait = viewportWidth / viewportHeight < 0.9;
  const round = Math.round;
  const inset = round(W * (portrait ? 0.06 : 0.15));
  const S = {
    x0: inset,
    y0: round(H * (portrait ? 0.12 : 0.155)),
    x1: W - inset,
    y1: round(H * (portrait ? 0.82 : 0.835)),
  };
  const bz = Math.max(5, round(W * (portrait ? 0.045 : 0.036)));
  const fr = Math.max(3, round(W * (portrait ? 0.025 : 0.02)));
  const B = grow(S, bz);
  const F = grow(B, fr);
  const rS = Math.max(4, round(Math.min(S.x1 - S.x0, S.y1 - S.y0) * 0.06));
  const rB = rS + bz;
  const rF = rB + fr;
  const r = round(W * (portrait ? 0.11 : 0.078));
  const y = portrait ? round(F.y1 + (H - F.y1) * 0.55) : B.y1 + round(fr * 0.4);

  return {
    P,
    W,
    H,
    portrait,
    S,
    B,
    F,
    rS,
    rB,
    rF,
    bz,
    fr,
    knobs: [
      { x: round(W * (portrait ? 0.22 : 0.3)), y, r },
      { x: round(W * (portrait ? 0.78 : 0.7)), y, r },
    ],
  };
}
