import type { ZoneId } from '@/lib/portfolio-data';
import type { RGB, SpritePalette } from '@/src/shared/models/pixel';
import { mix, PAL, PK, pack } from '@/src/shared/models/pixel';
import { hash } from '@/src/shared/models/hash';

export type GroundKind =
  | 'cobble'
  | 'planks'
  | 'grate'
  | 'grass'
  | 'path'
  | 'stone';
export type FarKind =
  | 'roofs'
  | 'shelves'
  | 'racks'
  | 'campus'
  | 'hills'
  | 'night';

export type ZoneArt = {
  sky: [number, number, number];
  ground: GroundKind;
  far: FarKind;
  props: readonly string[];
  obstacles: readonly string[];
  gameObstacles: readonly string[];
};

export type RunnerSprite = {
  rows: readonly string[];
  pal: SpritePalette;
  /** A glyph that alternates between two colors over time (LEDs, flames). */
  blink?: { glyph: string; a: RGB; b: RGB };
};

/** Art-only dark cloth shade, allowed on canvas only. */
export const DARK: RGB = [42, 43, 41];
const DARK_PK = pack(DARK);

export const OBSTACLE_SPRITES: Record<string, RunnerSprite> = {
  bug: {
    rows: [
      '..O..O..',
      '...OO...',
      '.OOOOOO.',
      'OXXOXXXO',
      'OXXXXXXO',
      '.O.O.O.O',
    ],
    pal: { O: PAL.ink, X: PAL.ox },
  },
  cone: {
    rows: ['...O...', '..OXO..', '..OWO..', '.OXXXO.', '.OWWWO.', 'OOOOOOO'],
    pal: { O: PAL.ink, X: PAL.ox, W: PAL.raised },
  },
  crate: {
    rows: [
      'OOOOOOO',
      'OFfFfFO',
      'OfOFOfO',
      'OFfOfFO',
      'OfOFOfO',
      'OFfFfFO',
      'OOOOOOO',
    ],
    pal: { O: PAL.ink, F: PAL.oxd, f: PAL.ox },
  },
  error: {
    rows: [
      '.OOOOO.',
      'OXXWXXO',
      'OXXWXXO',
      'OXXWXXO',
      'OXXXXXO',
      'OXXWXXO',
      '.OOOOO.',
    ],
    pal: { O: PAL.ink, X: PAL.ox, W: PAL.raised },
  },
  book: {
    rows: [
      'OOOOOOOO',
      'OXXWXXXO',
      'OOOOOOOO',
      'OBBBBWWO',
      'OBBWBBBO',
      'OOOOOOOO',
    ],
    pal: { O: PAL.ink, X: PAL.ox, W: PAL.raised, B: PAL.bgd },
  },
  lock: {
    rows: [
      'OOOOOOO',
      'ODDDDDO',
      'ODOOODO',
      'OOWWWOO',
      'OOWOWOO',
      'ODWWWDO',
      'OOOOOOO',
    ],
    pal: { O: PAL.ink, D: PAL.bgd, W: PAL.raised },
  },
};

const LAMP = [
  '.OOO.',
  'OWWWO',
  'OWWWO',
  '.OOO.',
  ...Array<string>(13).fill('..O..'),
  '.OOO.',
];

export const PROP_SPRITES: Record<string, RunnerSprite> = {
  lamp: { rows: LAMP, pal: { O: PAL.ink, W: PAL.oxs } },
  bush: {
    rows: ['..DDDD...', '.DLLLLDD.', 'DLLDLLLLD', 'DLLLLDLLD', '.DDDDDDD.'],
    pal: { D: PAL.bgdeep, L: PAL.bg },
  },
  sign: {
    rows: [
      'OOOOOOO',
      'OWWWWWO',
      'OWOWOWO',
      'OOOOOOO',
      '...O...',
      '...O...',
      '...O...',
    ],
    pal: { O: PAL.ink, W: PAL.raised },
  },
  shelf: {
    rows: [
      'OOOOOOOOOO',
      'O.X..Y.X.O',
      'O.X.YY.X.O',
      'OOOOOOOOOO',
      'OY.X..YX.O',
      'OY.XX.YX.O',
      'OOOOOOOOOO',
      'O........O',
      'O........O',
    ],
    pal: { O: PAL.oxd, X: PAL.ox, Y: PAL.bgd },
  },
  crates: {
    rows: [
      '..OOOOOOO..',
      '..OFfFfFO..',
      '..OfOFOfO..',
      '..OOOOOOO..',
      'OOOOOOOOOOO',
      'OFfFfOFfFfO',
      'OfOFOOfOFOO',
      'OOOOOOOOOOO',
    ],
    pal: { O: PAL.ink, F: PAL.oxd, f: PAL.ox },
  },
  rack: {
    rows: [
      'OOOOOOOO',
      'OkkkkkkO',
      'OkLkkRkO',
      'OkkkkkkO',
      'OkRkkLkO',
      'OkkkkkkO',
      'OkLkkRkO',
      'OkkkkkkO',
      'OkRkkkkO',
      'OkkkkkkO',
      'OOOOOOOO',
      '.O....O.',
    ],
    pal: { O: PAL.ink, k: DARK, L: PAL.bg, R: PAL.ox },
    blink: { glyph: 'R', a: PAL.ox, b: PAL.bgd },
  },
  cable: { rows: ['O......O', '.O....O.', '..OOOO..'], pal: { O: PAL.bgdeep } },
  tree: {
    rows: [
      '...OOOOO...',
      '..OLLLLLO..',
      '.OLLDLLLLO.',
      'OLLLLLLDLLO',
      'OLDLLLLLLLO',
      'OLLLLLDLLDO',
      '.ODLLLLLLO.',
      '..OODDDOO..',
      '....OTO....',
      '....OTO....',
      '....OTO....',
      '....OTO....',
      '...OOTOO...',
    ],
    pal: { O: PAL.ink, L: PAL.bg, D: PAL.bgd, T: PAL.oxs },
  },
  bench: {
    rows: [
      'OOOOOOOOOOO',
      'OXXXXXXXXXO',
      'OOOOOOOOOOO',
      '.O.......O.',
      '.O.......O.',
      'OOO.....OOO',
    ],
    pal: { O: PAL.ink, X: PAL.ox },
  },
  books: {
    rows: [
      '..OOOOO..',
      '.OXXWXXO.',
      '.OOOOOOO.',
      'OBBBWWBBO',
      'OBBWBBBBO',
      'OOOOOOOOO',
    ],
    pal: { O: PAL.ink, X: PAL.ox, W: PAL.raised, B: PAL.bgd },
  },
  flag: {
    rows: [
      'OOOOOO.',
      'OXXXXXO',
      'OXWWXO.',
      'OXXXO..',
      'OOOO...',
      'O......',
      'O......',
      'O......',
      'O......',
      'O......',
      'O......',
      'O......',
      'O......',
      'OOO....',
    ],
    pal: { O: PAL.ink, X: PAL.ox, W: PAL.raised },
  },
  signpost: {
    rows: [
      'OOOOOOOO.',
      'OWWWWWWOO',
      'OOOOOOOO.',
      '...OTO...',
      '...OTO...',
      '...OTO...',
      '...OTO...',
      '...OTO...',
      '..OOTOO..',
    ],
    pal: { O: PAL.ink, W: PAL.raised, T: PAL.oxs },
  },
  torch: {
    rows: [
      '..R..',
      '.RWR.',
      '.RWR.',
      'OOOOO',
      '.OTO.',
      '..O..',
      '..O..',
      '..O..',
      '..O..',
      '..O..',
      '..O..',
      '..O..',
      '.OOO.',
    ],
    pal: { O: PAL.ink, R: PAL.ox, W: PAL.raised, T: PAL.oxd },
    blink: { glyph: 'R', a: PAL.ox, b: PAL.oxs },
  },
  pillar: {
    rows: [
      'OOOOOOO',
      'ODDDDDO',
      '.OBBBO.',
      '.ODBBO.',
      '.OBBDO.',
      '.ODBBO.',
      '.OBBBO.',
      '.OBDBO.',
      '.OBBBO.',
      'ODDDDDO',
      'OOOOOOO',
    ],
    pal: { O: PAL.ink, D: PAL.bg, B: PAL.bgd },
  },
};

const stamp = (
  rows: readonly string[],
  points: readonly (readonly [number, number])[],
  glyph: string,
) =>
  rows.map((row, y) => {
    let out = row;
    for (const [px, py] of points)
      if (py === y) out = out.slice(0, px) + glyph + out.slice(px + 1);
    return out;
  });

const CRYSTAL = [
  '.....OO.....',
  '....OLLO....',
  '...OLLCCO...',
  '..OLLCCCDO..',
  '.OLLCCCCDDO.',
  'OLLCCCCCCDDO',
  'OLCCCCCCCDDO',
  'OLCCCCCCCDDO',
  '.OCCCCCCDDO.',
  '..OCCCCCDO..',
  '...OCCCDO...',
  '....OCDO....',
  '....ODDO....',
  '.....OO.....',
  '..OOOOOOOO..',
  '.OBBBBBBBBO.',
  'OOOOOOOOOOOO',
];

/** Two sparkle frames: dim single pixels, then plus-shaped glints. */
export const SAVE_CRYSTAL: {
  frames: readonly [readonly string[], readonly string[]];
  pal: SpritePalette;
} = {
  frames: [
    stamp(
      CRYSTAL,
      [
        [1, 1],
        [10, 1],
      ],
      'C',
    ),
    stamp(
      CRYSTAL,
      [
        [1, 0],
        [0, 1],
        [1, 1],
        [2, 1],
        [1, 2],
        [10, 0],
        [9, 1],
        [10, 1],
        [11, 1],
        [10, 2],
      ],
      'W',
    ),
  ],
  pal: {
    O: PAL.ink,
    L: PAL.raised,
    C: PAL.bg,
    D: PAL.bgd,
    B: PAL.bgdeep,
    W: PAL.raised,
  },
};

export const ZONES: Record<ZoneId, ZoneArt> = {
  street: {
    sky: [PK.paper, PK.pdeep, 0.07],
    far: 'roofs',
    ground: 'cobble',
    props: ['lamp', 'bush', 'bush', 'sign'],
    obstacles: ['bug', 'cone', 'bug'],
    gameObstacles: ['bug', 'cone'],
  },
  shop: {
    sky: [PK.pdeep, PK.paper, 0.3],
    far: 'shelves',
    ground: 'planks',
    props: ['shelf', 'crates', 'sign'],
    obstacles: ['crate', 'bug'],
    gameObstacles: ['crate', 'bug'],
  },
  server: {
    sky: [PK.paper, PK.bg, 0.16],
    far: 'racks',
    ground: 'grate',
    props: ['rack', 'rack', 'cable'],
    obstacles: ['error', 'bug', 'error'],
    gameObstacles: ['error', 'bug'],
  },
  campus: {
    sky: [PK.paper, PK.raised, 0.4],
    far: 'campus',
    ground: 'grass',
    props: ['tree', 'bench', 'books', 'tree'],
    obstacles: ['book', 'bug', 'book'],
    gameObstacles: ['book', 'bug'],
  },
  map: {
    sky: [PK.pdeep, PK.paper, 0.5],
    far: 'hills',
    ground: 'path',
    props: ['flag', 'signpost', 'flag'],
    obstacles: ['lock', 'bug', 'lock'],
    gameObstacles: ['lock', 'bug'],
  },
  save: {
    sky: [PK.bgdeep, PK.ink, 0.3],
    far: 'night',
    ground: 'stone',
    props: ['torch', 'pillar', 'torch'],
    obstacles: [],
    gameObstacles: ['bug', 'error'],
  },
};

export function groundColor(
  kind: GroundKind,
  wx: number,
  y: number,
  depth: number,
): number {
  if (depth === 0) return PK.ink;
  switch (kind) {
    case 'cobble': {
      if (depth === 1) return PK.bg;
      const row = Math.floor((depth - 2) / 3);
      const off = row % 2 ? 3 : 0;
      if ((depth - 2) % 3 === 2 || (wx + off + 600) % 6 === 5) return PK.bgdeep;
      return mix(wx, y, PK.bg, PK.bgd, 0.3);
    }
    case 'planks': {
      if (depth === 1) return PK.oxs;
      const row = Math.floor((depth - 2) / 3);
      if ((depth - 2) % 3 === 2 || (wx + row * 5 + 1400) % 14 === 0)
        return PK.oxdeep;
      return mix(wx, y, PK.ox, PK.oxd, 0.35);
    }
    case 'grass': {
      if (depth === 1)
        return (wx + 800) % 4 === 0
          ? PK.bgdeep
          : mix(wx, y, PK.bg, PK.bgd, 0.5);
      if (depth === 2) return (wx + 801) % 5 === 0 ? PK.bgdeep : PK.bgd;
      if (depth === 3) return PK.bgdeep;
      return hash(wx * 5 + depth * 131) > 0.95
        ? PK.ox
        : mix(wx, y, PK.oxs, PK.pdeep, 0.4);
    }
    case 'path': {
      if (depth <= 2) return PK.oxd;
      return ((wx + depth) & 1) === 0 ? PK.oxd : PK.pdeep;
    }
    case 'stone': {
      if (depth === 1) return PK.bg;
      const row = Math.floor((depth - 2) / 4);
      const off = row % 2 ? 5 : 0;
      if ((depth - 2) % 4 === 3 || (wx + off + 800) % 10 === 9) return PK.ink;
      return mix(wx, y, PK.bgd, PK.bgdeep, 0.35);
    }
    default:
      if (depth === 1) return PK.bgd;
      if ((wx + 800) % 4 === 0 || depth % 4 === 0) return PK.bgdeep;
      return (wx + depth) & 1 ? PK.ink : DARK_PK;
  }
}

const SHELF_OFFSETS = [10, 18] as const;

/** Paints one parallax layer at half scroll speed into `b` (0 = transparent). */
export function drawFar(
  b: Uint32Array,
  W: number,
  baseY: number,
  kind: FarKind,
  wx0: number,
  t: number,
): void {
  const FC = 22;
  const fw = wx0 * 0.5;
  const put = (x: number, y: number, color: number) => {
    if (x >= 0 && x < W && y >= 0 && y * W + x < b.length) b[y * W + x] = color;
  };
  for (let c = Math.floor(fw / FC) - 1; c * FC < fw + W + FC; c++) {
    const x0 = Math.round(c * FC - fw);
    const r = hash(c * 53 + 3);
    if (kind === 'roofs') {
      const w = 12 + Math.round(r * 8);
      const h = 6 + Math.round(hash(c * 59) * 9);
      for (let y = 0; y < h + 4; y++) {
        for (let x = 0; x < w; x++) {
          const inRoof =
            y >= h ? Math.abs(x - w / 2) < (h + 4 - y) * 1.2 : true;
          if (!inRoof) continue;
          const win =
            y < h - 2 &&
            y > 1 &&
            y % 4 < 2 &&
            x % 5 > 1 &&
            x % 5 < 4 &&
            hash(c * 61 + x * 3 + y) > 0.45;
          put(x0 + x, baseY - 4 - y, win ? PK.raised : PK.pdeep);
        }
      }
    } else if (kind === 'shelves') {
      for (let x = 0; x < FC; x++) {
        for (const sy of SHELF_OFFSETS) {
          const py = baseY - sy;
          put(x0 + x, py, PK.oxs);
          if (hash(c * 31 + x) > 0.62)
            for (let k = 1; k <= 3; k++)
              put(x0 + x, py - k, hash(c * 7 + x) > 0.5 ? PK.oxs : PK.bg);
        }
      }
    } else if (kind === 'racks') {
      const w = 9;
      const h = 16 + Math.round(r * 6);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const led =
            x > 1 && x < w - 2 && y % 3 === 1 && hash(c * 17 + x + y * 9) > 0.7;
          put(
            x0 + x,
            baseY - 3 - y,
            led ? (Math.floor(t / 350 + x + y) % 3 ? PK.bgd : PK.oxs) : PK.bg,
          );
        }
      }
    } else if (kind === 'campus') {
      if (r < 0.4) {
        // school building: pediment, window grid, door
        const w = 20;
        const h = 10 + Math.round(hash(c * 59) * 6);
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const edge = y === h - 1 || x === 0 || x === w - 1;
            const win =
              y > 2 && y < h - 3 && y % 4 < 2 && x % 5 > 0 && x % 5 < 3;
            const door = y < 4 && x > 8 && x < 12;
            put(
              x0 + x,
              baseY - 3 - y,
              edge ? PK.bgd : door ? PK.bgdeep : win ? PK.raised : PK.bg,
            );
          }
        }
        for (let y = 0; y < 3; y++)
          for (let x = 0; x < 8 - y * 2; x++)
            put(x0 + 6 + y + x, baseY - 3 - h - y, PK.bgd);
      } else {
        // tree: round crown with dithered shade and a trunk
        const cr = 6 + Math.round(hash(c * 59) * 3);
        const cx = x0 + 8;
        const cy = baseY - 3 - 7 - cr;
        for (let y = -cr; y <= cr; y++) {
          for (let x = -cr; x <= cr; x++) {
            if (x * x + y * y > cr * cr) continue;
            put(
              cx + x,
              cy + y,
              mix(cx + x, cy + y, PK.bg, PK.bgd, x + y > 0 ? 0.55 : 0.12),
            );
          }
        }
        for (let y = 0; y < 8; y++) put(cx, baseY - 3 - y, PK.oxs);
      }
    } else if (kind === 'hills') {
      // rolling hills with the occasional pennant on the crest
      const hw = FC + 8;
      const hh = 5 + Math.round(r * 9);
      for (let x = 0; x < hw; x++) {
        const top = Math.round(Math.sin((Math.PI * x) / hw) * hh);
        for (let y = 0; y < top; y++)
          put(
            x0 + x - 4,
            baseY - 3 - y,
            y === top - 1
              ? PK.oxs
              : mix(x0 + x, y, PK.oxs, PK.pdeep, 0.3 + (0.5 * (top - y)) / hh),
          );
      }
      if (hash(c * 67) > 0.45) {
        const px = Math.round(x0 + hw / 2 - 4);
        for (let y = 0; y < 8; y++) put(px, baseY - 3 - hh - y, PK.ink);
        for (let y = 0; y < 3; y++)
          for (let x = 1; x < 5 - y; x++)
            put(px + x, baseY - 3 - hh - 7 + y, PK.ox);
      }
    } else {
      // night: sparse twinkling stars
      for (let n = 0; n < 2; n++) {
        const sx = x0 + Math.floor(hash(c * 71 + n) * FC);
        const sy = baseY - 8 - Math.floor(hash(c * 73 + n * 9) * (baseY - 12));
        const tw = Math.floor(t / 520 + c + n) % 3;
        put(sx, sy, tw === 0 ? PK.bg : PK.raised);
        if (hash(c * 79 + n) > 0.8 && tw !== 0) {
          put(sx - 1, sy, PK.bg);
          put(sx + 1, sy, PK.bg);
          put(sx, sy - 1, PK.bg);
          put(sx, sy + 1, PK.bg);
        }
      }
    }
  }
}
