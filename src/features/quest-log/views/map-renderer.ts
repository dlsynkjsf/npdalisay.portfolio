import { PAL, PK, dith, mix, paintSprite } from '@/src/shared/models/pixel';
import { hash } from '@/src/shared/models/hash';
import {
  REGIONS,
  type MapLayout,
  type Region,
  type RegionFilter,
} from '../models/quest';

const SPR_PAL = {
  O: PAL.ink,
  W: PAL.raised,
  P: PAL.pdeep,
  X: PAL.ox,
  S: PAL.oxs,
  D: PAL.oxd,
  B: PAL.bgd,
  K: PAL.bgdeep,
  G: PAL.bg,
};
const SCHOOL = [
  '........O........',
  '.......OBO.......',
  '......OBBBO......',
  '.....OBBBBBO.....',
  '...OOOOOOOOOOO...',
  '...OWWWWWWWWWO...',
  '...OWKWWWWWKWO...',
  '...OWWWWWWWWWO...',
  '...OWKWWOOWKWO...',
  '...OWWWWOOWWWO...',
  '..OOOOOOOOOOOOO..',
  '..OGGGGGGGGGGGO..',
  '..OOOOOOOOOOOOO..',
];
const GUILD = [
  '.O...............O.',
  '.OXXXXXXXXXXXXXXXO.',
  'OSSSSSSSSSSSSSSSSSO',
  'OOOOOOOOOOOOOOOOOOO',
  '.OPPPPPPPPPPPPPPPO.',
  '.OPXXPPPPOOPPPXXPO.',
  '.OPXXPPPPOOPPPXXPO.',
  '.OPXXPPPPOOPPPXXPO.',
  '.OPXDPPPPOOPPPXDPO.',
  '.OPPPPPPPOOPPPPPPO.',
  '.OOOOOOOOOOOOOOOOO.',
];
const FORT = [
  '.O......OOO......O.',
  '.OXX....OKO....XXO.',
  '.OXO...OOOOO...OXO.',
  'OOOOO..OWWWO..OOOOO',
  'OPPPO.OOOOOOO.OPPPO',
  'OPKPOOOPPPPPOOOPKPO',
  'OPPPPPPPPPPPPPPPPPO',
  'OPPPPPPPOOOPPPPPPPO',
  'OPKPPPPOOOOOPPPPKPO',
  'OPPPPPPOODOOPPPPPPO',
  'OOOOOOOOOOOOOOOOOOO',
];
const SPRITES: Record<Region, string[]> = {
  academy: SCHOOL,
  guild: GUILD,
  missions: FORT,
};
const ROUTE: Record<Region, [number, number]> = {
  academy: [PK.bgdeep, PK.bg],
  guild: [PK.oxs, PK.raised],
  missions: [PK.ox, PK.oxs],
};
const GROUND: Record<Region, [number, number]> = {
  academy: [PK.bg, PK.pdeep],
  guild: [PK.oxs, PK.pdeep],
  missions: [PK.oxd, PK.oxs],
};

function catmull(a: number, b: number, c: number, d: number, t: number) {
  const t2 = t * t,
    t3 = t2 * t;
  return (
    0.5 *
    (2 * b +
      (-a + c) * t +
      (2 * a - 5 * b + 4 * c - d) * t2 +
      (-a + 3 * b - 3 * c + d) * t3)
  );
}

/**
 * Paints the world map: region bands, trees, dotted routes, landmarks; regions outside the filter
 * fade to paper. Returns a repaint that shifts the route dashes by `phase` (0–3 samples) so they
 * march from each region's first quest toward its newest. Ground and trees are painted once.
 */
export function drawMap(
  cv: HTMLCanvasElement,
  L: Record<Region, MapLayout>,
  P: number,
  focus: RegionFilter,
): (phase: number) => void {
  const W = Math.floor(cv.clientWidth / P),
    H = Math.floor(cv.clientHeight / P);
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(W, H),
    b = new Uint32Array(img.data.buffer);
  const inBand = (r: Region, x: number, y: number) => {
    const [u0, v0, u1, v1] = L[r].band;
    return x >= u0 * W && x < u1 * W && y >= v0 * H && y < v1 * H;
  };
  const put = (x: number, y: number, c: number) => {
    if (x >= 0 && x < W && y >= 0 && y < H) b[y * W + x] = c;
  };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let c = mix(x, y, PK.paper, PK.pdeep, 0.2);
      for (const r of REGIONS)
        if (inBand(r.id, x, y)) {
          const [u0, v0, u1, v1] = L[r.id].band;
          const edge =
            x - u0 * W < 1 ||
            u1 * W - x <= 1 ||
            y - v0 * H < 1 ||
            v1 * H - y <= 1;
          c = edge
            ? PK.ink
            : mix(
                x,
                y,
                GROUND[r.id][0],
                GROUND[r.id][1],
                0.55 + 0.15 * hash(x * 7 + y * 131),
              );
          if (!edge && hash(x * 13 + y * 29) > 0.985) c = PK.paper;
        }
      b[y * W + x] = c;
    }
  // trees in each region
  for (const r of REGIONS)
    for (let k = 0; k < 7; k++) {
      const [u0, v0, u1, v1] = L[r.id].band;
      const x = Math.round((u0 + (u1 - u0) * hash(k * 11 + r.id.length)) * W),
        y = Math.round((v0 + (v1 - v0) * hash(k * 17 + r.id.length * 3)) * H);
      const near = [...L[r.id].nodes, L[r.id].lm].some(
        ([u, v]) => Math.hypot(u * W - x, v * H - y) < 15,
      );
      if (
        near ||
        x < u0 * W + 2 ||
        y < v0 * H + 2 ||
        x + 3 > u1 * W - 2 ||
        y + 4 > v1 * H - 2
      )
        continue;
      for (let dy = 0; dy < 4; dy++)
        for (let dx = 0; dx < 3; dx++)
          put(x + dx, y + dy, dy < 3 ? PK.bgd : PK.oxd);
    }
  const base = b.slice();

  return (phase: number) => {
    b.set(base);
    paintRoutes(phase);
    paintLandmarks();
    dimOthers();
    ctx.putImageData(img, 0, 0);
  };

  function paintRoutes(phase: number) {
    for (const r of REGIONS) {
      const pts = L[r.id].nodes.map(
        ([u, v]) => [u * W, v * H] as [number, number],
      );
      let s = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)],
          p1 = pts[i],
          p2 = pts[i + 1],
          p3 = pts[Math.min(pts.length - 1, i + 2)];
        const n = Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 2);
        for (let k = 0; k < n; k++) {
          const t = k / n;
          const x = Math.round(catmull(p0[0], p1[0], p2[0], p3[0], t)),
            y = Math.round(catmull(p0[1], p1[1], p2[1], p3[1], t));
          if ((((++s - phase) % 4) + 4) % 4 > 1) continue;
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++)
              put(
                x + dx,
                y + dy,
                dx === 0 && dy === 0 ? ROUTE[r.id][1] : ROUTE[r.id][0],
              );
        }
      }
    }
  }

  // landmarks, with a hard ink shadow
  function paintLandmarks() {
    for (const r of REGIONS) {
      const rows = SPRITES[r.id],
        w = rows[0].length;
      const ox = Math.round(L[r.id].lm[0] * W - w / 2),
        oy = Math.round(L[r.id].lm[1] * H - rows.length);
      for (let i = 0; i < rows.length; i++)
        for (let j = 0; j < w; j++)
          if (rows[i][j] !== '.' && rows[i][j] !== undefined)
            put(ox + j + 2, oy + i + 2, PK.ink);
      paintSprite(b, W, rows, ox, oy, SPR_PAL);
    }
  }

  // dim the regions that are not in focus
  function dimOthers() {
    if (focus !== 'all')
      for (const r of REGIONS)
        if (r.id !== focus) {
          for (let y = 0; y < H; y++)
            for (let x = 0; x < W; x++)
              if (inBand(r.id, x, y) && dith(x, y, 0.7))
                b[y * W + x] = PK.paper;
        }
  }
}
