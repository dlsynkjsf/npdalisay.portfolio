import type { ZoneId } from '@/lib/portfolio-data';
import { hash } from '@/src/shared/models/hash';
import { PK, mix } from '@/src/shared/models/pixel';

type Buf = { b: Uint32Array; W: number; H: number };

const px = (t: Buf, x: number, y: number, c: number) => {
  if (x >= 0 && x < t.W && y >= 0 && y < t.H) t.b[y * t.W + x] = c;
};
const rect = (
  t: Buf,
  x: number,
  y: number,
  w: number,
  h: number,
  c: number,
) => {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) px(t, x + i, y + j, c);
};
const box = (
  t: Buf,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: number,
  line: number,
) => {
  rect(t, x, y, w, h, line);
  rect(t, x + 1, y + 1, w - 2, h - 2, fill);
};
const dbox = (
  t: Buf,
  x: number,
  y: number,
  w: number,
  h: number,
  a: number,
  c: number,
  lv: number,
  line: number,
) => {
  box(t, x, y, w, h, a, line);
  for (let j = 1; j < h - 1; j++)
    for (let i = 1; i < w - 1; i++)
      px(t, x + i, y + j, mix(x + i, y + j, a, c, lv));
};
/** Filled triangle with a 1px outline: apex at (cx, top), base at y = top + h. */
const tri = (
  t: Buf,
  cx: number,
  top: number,
  h: number,
  halfBase: number,
  fill: (x: number, y: number) => number,
  line: number,
) => {
  for (let j = 0; j <= h; j++) {
    const half = Math.round((halfBase * j) / h);
    for (let i = -half; i <= half; i++)
      px(
        t,
        cx + i,
        top + j,
        i === -half || i === half || j === 0 ? line : fill(cx + i, top + j),
      );
  }
};

/** Big background landmarks, 45-60% of the sky height, drawn at 0.4 parallax. */
export function drawLandmarks(
  b: Uint32Array,
  W: number,
  H: number,
  z: ZoneId,
  wx0: number,
  base: number,
  t: number,
) {
  const T: Buf = { b, W, H };
  const fw = wx0 * 0.4;
  const cell = (
    {
      street: 62,
      shop: 124,
      server: 34,
      campus: 156,
      map: 150,
      save: 280,
    } as Record<ZoneId, number>
  )[z];
  for (let c = Math.floor(fw / cell) - 1; c * cell < fw + W + cell; c++) {
    const r = hash(c * 131 + 7),
      r2 = hash(c * 137 + 3);
    const x0 = Math.round(c * cell - fw + r2 * 6);
    if (z === 'street') {
      const w = 34 + Math.round(r * 14),
        h = Math.round(base * (0.26 + r2 * 0.32));
      const top = base - h;
      dbox(T, x0, top, w, h, PK.pdeep, PK.bg, 0.2, PK.bgd);
      // pitched roof
      tri(
        T,
        x0 + Math.round(w / 2),
        top - 12,
        12,
        Math.round(w / 2) + 2,
        (x, y) => mix(x, y, PK.oxs, PK.ox, 0.3),
        PK.bgd,
      );
      if (r > 0.5) rect(T, x0 + w - 9, top - 14, 4, 10, PK.bgd);
      for (let wy = top + 6; wy + 8 < base - 8; wy += 12)
        for (let wx = x0 + 5; wx + 6 < x0 + w - 3; wx += 10) {
          const lit = hash(c * 977 + wx * 31 + wy) > 0.55;
          box(T, wx, wy, 6, 8, lit ? PK.raised : PK.bg, PK.bgd);
          if (lit) rect(T, wx + 2, wy + 1, 1, 6, PK.pdeep);
        }
      box(T, x0 + Math.round(w / 2) - 3, base - 12, 7, 12, PK.ox, PK.ink);
    } else if (z === 'shop') {
      const w = 92,
        h = Math.round(base * (0.46 + r * 0.1)),
        top = base - h;
      dbox(T, x0, top, w, h, PK.oxd, PK.oxdeep, 0.25, PK.ink);
      box(T, x0 + 6, top + 6, w - 12, 12, PK.raised, PK.ink);
      for (let k = 0; k < 6; k++)
        rect(T, x0 + 12 + k * 12, top + 9, 6, 6, k % 2 ? PK.ox : PK.bgd);
      for (let k = 0; k < w; k += 8) {
        rect(T, x0 + k, top + 24, 8, 9, (k / 8) % 2 ? PK.raised : PK.ox);
        rect(T, x0 + k, top + 33, 8, 2, PK.ink);
      }
      for (const wxo of [8, w - 40]) {
        box(T, x0 + wxo, top + 40, 32, Math.min(34, h - 62), PK.bg, PK.ink);
        for (let sx = 0; sx < 24; sx += 6)
          rect(
            T,
            x0 + wxo + 4 + sx,
            top + 52,
            4,
            8,
            [PK.ox, PK.oxs, PK.raised, PK.bgd][(sx / 6 + c) & 3],
          );
        rect(T, x0 + wxo + 3, top + 62, 26, 2, PK.oxs);
      }
      box(T, x0 + Math.round(w / 2) - 7, base - 22, 14, 22, PK.ox, PK.ink);
    } else if (z === 'server') {
      const w = 16 + Math.round(r * 4) * 2,
        h = Math.round(base * (0.3 + r2 * 0.3)),
        top = base - h;
      box(T, x0, top, w, h, PK.bgd, PK.ink);
      rect(T, x0 + 1, top + 1, 2, h - 2, PK.bg);
      for (let y = top + 4; y < base - 4; y += 5) {
        rect(T, x0 + 3, y, w - 6, 3, PK.ink);
        for (let x = x0 + 4; x < x0 + w - 4; x += 3) {
          const k = Math.floor(t / 380 + x * 0.7 + y) % 4;
          px(
            T,
            x,
            y + 1,
            hash(c * 53 + x * 7 + y) > 0.5
              ? k === 0
                ? PK.ox
                : PK.oxs
              : k === 1
                ? PK.raised
                : PK.bg,
          );
        }
      }
      rect(T, x0 + Math.round(w / 2), top - 8, 1, 8, PK.ink);
      px(
        T,
        x0 + Math.round(w / 2),
        top - 9,
        Math.floor(t / 450 + c) % 2 ? PK.ox : PK.oxs,
      );
    } else if (z === 'campus') {
      const bx = x0,
        w = 100,
        h = Math.round(base * 0.4),
        top = base - h;
      dbox(T, bx, top, w, h, PK.bgd, PK.bg, 0.3, PK.bgdeep);
      tri(T, bx + 50, top - 20, 20, 58, () => PK.raised, PK.bgdeep);
      for (let k = 0; k < 6; k++)
        box(T, bx + 8 + k * 15, top + 8, 7, h - 16, PK.raised, PK.bgdeep);
      box(T, bx + 44, top + h - 20, 12, 20, PK.bgdeep, PK.ink);
      box(T, bx + 44, top - 12, 12, 12, PK.raised, PK.bgdeep);
      rect(T, bx + 49, top - 10, 2, 5, PK.ink);
      rect(T, bx + 49, top - 6, 4, 1, PK.ink);
      rect(T, bx - 2, base - 3, w + 4, 3, PK.bgdeep);
      // trees
      for (const [ox, cr] of [
        [116, 15],
        [138, 11],
      ] as const) {
        const cx = x0 + ox,
          cy = base - 14 - cr;
        for (let y = -cr; y <= cr; y++)
          for (let x = -cr; x <= cr; x++) {
            const d = x * x + y * y;
            if (d > cr * cr) continue;
            px(
              T,
              cx + x,
              cy + y,
              d > (cr - 1) * (cr - 1)
                ? PK.bgdeep
                : mix(cx + x, cy + y, PK.bg, PK.bgd, x + y > 0 ? 0.6 : 0.2),
            );
          }
        rect(T, cx - 1, cy + cr, 3, base - cy - cr, PK.oxd);
      }
    } else if (z === 'map') {
      const w = 48 + Math.round(r * 22),
        h = Math.round(base * (0.36 + r2 * 0.24));
      tri(
        T,
        x0 + w,
        base - h,
        h,
        w,
        (x, y) =>
          x < x0 + w
            ? mix(x, y, PK.oxs, PK.pdeep, 0.3)
            : mix(x, y, PK.ox, PK.oxd, 0.35),
        PK.ink,
      );
      const cap = Math.round(h * 0.28);
      for (let j = 1; j < cap; j++)
        for (
          let i = -Math.round((w * j) / h) + 1;
          i < Math.round((w * j) / h);
          i++
        )
          px(
            T,
            x0 + w + i,
            base - h + j,
            (i + j) % 7 < 3 && j > cap - 5 ? PK.pdeep : PK.raised,
          );
      if (r > 0.55) {
        // castle with flags on the foothill
        const cx = x0 + w + 62;
        box(T, cx, base - 40, 38, 40, PK.pdeep, PK.ink);
        for (const tx of [-6, 30]) {
          box(T, cx + tx, base - 54, 14, 54, PK.paper, PK.ink);
          for (let k = 0; k < 14; k += 4)
            rect(T, cx + tx + k, base - 58, 3, 4, PK.ink);
          rect(T, cx + tx + 6, base - 76, 1, 18, PK.ink);
          rect(T, cx + tx + 7, base - 76, 8, 5, PK.ox);
        }
        box(T, cx + 14, base - 22, 10, 22, PK.oxd, PK.ink);
      }
    } else {
      // night castle silhouette
      const cx = x0,
        w = 110,
        h = Math.round(base * 0.38),
        top = base - h;
      const fill = PK.ink,
        line = PK.bgdeep;
      box(T, cx, top, w, h, fill, line);
      for (let k = 0; k < w; k += 8) rect(T, cx + k, top - 4, 5, 4, line);
      for (const [tx, th] of [
        [-10, 36],
        [w - 14, 44],
        [44, 28],
      ] as const) {
        box(T, cx + tx, top - th, 24, th + 6, fill, line);
        tri(T, cx + tx + 12, top - th - 18, 18, 15, () => PK.oxdeep, line);
        rect(T, cx + tx + 12, top - th - 28, 1, 10, line);
        rect(T, cx + tx + 13, top - th - 28, 7, 4, PK.ox);
        box(
          T,
          cx + tx + 9,
          top - th + 8,
          6,
          9,
          Math.floor(t / 900 + tx) % 3 ? PK.oxs : PK.oxd,
          line,
        );
      }
      for (let k = 0; k < 3; k++)
        box(
          T,
          cx + 24 + k * 22,
          top + 14,
          7,
          10,
          hash(c * 7 + k) > 0.4 ? PK.oxs : PK.bgdeep,
          line,
        );
      box(T, cx + w / 2 - 8, base - 22, 16, 22, PK.oxdeep, line);
    }
  }
}
