import type { CabinetGeometry } from './cabinet-geometry';

export type PathMask = { idx: Int32Array; kind: Uint8Array; s: Float32Array };

export const SCREEN_PATHS: readonly (readonly [number, number])[][] = [
  [
    [0.42, -0.08],
    [0.38, 0.06],
    [0.24, 0.13],
    [0.11, 0.24],
    [0.07, 0.38],
    [0.13, 0.48],
    [0.24, 0.45],
    [0.23, 0.34],
    [0.13, 0.35],
    [0.07, 0.5],
    [0.09, 0.66],
    [0.2, 0.79],
    [0.34, 0.87],
    [0.48, 1.08],
  ],
  [
    [1.08, 0.22],
    [0.92, 0.17],
    [0.8, 0.24],
    [0.79, 0.37],
    [0.88, 0.45],
    [0.95, 0.36],
    [0.88, 0.29],
    [0.8, 0.4],
    [0.83, 0.56],
    [0.94, 0.68],
    [0.91, 0.83],
    [0.78, 0.9],
    [0.64, 1.08],
  ],
];

function catmull(
  p0: number,
  p1: number,
  p2: number,
  p3: number,
  t: number,
): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

export function buildPathMask(
  { W, H, S }: CabinetGeometry,
  region: Uint8Array,
): PathMask {
  const screenWidth = S.x1 - S.x0;
  const screenHeight = S.y1 - S.y0;
  const radius = Math.max(3, screenWidth * 0.016);
  const r = Math.ceil(radius);
  const pixelKinds = new Uint8Array(W * H);
  const pixelDistances = new Float32Array(W * H);

  for (const points of SCREEN_PATHS) {
    const scaled = points.map(([u, v]) => [
      S.x0 + u * screenWidth,
      S.y0 + v * screenHeight,
    ]);
    let distance = 0;
    let prev: [number, number] | undefined;
    for (let i = 0; i < scaled.length - 1; i++) {
      const p0 = scaled[Math.max(0, i - 1)];
      const p1 = scaled[i];
      const p2 = scaled[i + 1];
      const p3 = scaled[Math.min(scaled.length - 1, i + 2)];
      const n = Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 3);
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        const x = catmull(p0[0], p1[0], p2[0], p3[0], t);
        const y = catmull(p0[1], p1[1], p2[1], p3[1], t);
        if (prev) distance += Math.hypot(x - prev[0], y - prev[1]);
        prev = [x, y];
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const px = Math.round(x) + dx;
            const py = Math.round(y) + dy;
            if (px < 0 || py < 0 || px >= W || py >= H) continue;
            const j = py * W + px;
            if (region[j] !== 3) continue;
            const d2 = (px - x) ** 2 + (py - y) ** 2;
            if (d2 > radius * radius) continue;
            if (d2 <= (radius - 1.15) ** 2) {
              pixelKinds[j] = 2;
              pixelDistances[j] = distance;
            } else if (pixelKinds[j] === 0) {
              pixelKinds[j] = 1;
              pixelDistances[j] = distance;
            }
          }
        }
      }
    }
  }

  // Each entry n describes the pixel at idx[n], with kind[n] and s[n] stored alongside it.
  const indices: number[] = [];
  for (let j = 0; j < pixelKinds.length; j++) {
    if (pixelKinds[j]) indices.push(j);
  }
  return {
    idx: Int32Array.from(indices),
    kind: Uint8Array.from(indices, (j) => pixelKinds[j]),
    s: Float32Array.from(indices, (j) => pixelDistances[j]),
  };
}
