import { PK } from '@/src/shared/models/pixel';
import type { CabinetGeometry } from './cabinet-geometry';

type ScreenSprite = {
  map: readonly (readonly string[])[];
  u: number;
  v: number;
  col: Readonly<Record<string, keyof typeof PK>>;
  phase: number;
};

const FLOWER = [
  ['...X...', '.X.X.X.', '..XXX..', 'XXX.XXX', '..XXX..', '.X.X.X.', '...X...'],
  ['X.....X', '.X.X.X.', '..XXX..', '.XX.XX.', '..XXX..', '.X.X.X.', 'X.....X'],
];
const LEAF_A = [
  '.....DD.',
  '...DDLD.',
  '..DLLLLD',
  '.DLLDLLD',
  '.DLDLLD.',
  'DLDLLD..',
  'DDLLD...',
  'D.DD....',
  'D.......',
];
const LEAF = [LEAF_A, LEAF_A.map((row) => '.' + row.slice(0, -1))];

export const SCREEN_SPRITES: readonly ScreenSprite[] = [
  { map: FLOWER, u: 0.09, v: 0.1, col: { X: 'oxd' }, phase: 0 },
  { map: FLOWER, u: 0.15, v: 0.17, col: { X: 'oxd' }, phase: 1 },
  { map: FLOWER, u: 0.86, v: 0.09, col: { X: 'oxd' }, phase: 2 },
  { map: FLOWER, u: 0.93, v: 0.16, col: { X: 'oxd' }, phase: 3 },
  { map: FLOWER, u: 0.93, v: 0.52, col: { X: 'ox' }, phase: 1 },
  { map: LEAF, u: 0.31, v: 0.19, col: { D: 'bgdeep', L: 'bg' }, phase: 0 },
  { map: LEAF, u: 0.04, v: 0.58, col: { D: 'bgdeep', L: 'bg' }, phase: 1 },
  { map: LEAF, u: 0.74, v: 0.27, col: { D: 'bgdeep', L: 'bg' }, phase: 2 },
  { map: LEAF, u: 0.86, v: 0.76, col: { D: 'bgdeep', L: 'bg' }, phase: 0 },
  { map: LEAF, u: 0.15, v: 0.86, col: { D: 'bgdeep', L: 'bg' }, phase: 1 },
];

export function drawSprites(
  out: Uint32Array,
  region: Uint8Array,
  { W, S }: CabinetGeometry,
  t: number,
  reduced: boolean,
): void {
  const screenWidth = S.x1 - S.x0;
  const screenHeight = S.y1 - S.y0;
  for (const sprite of SCREEN_SPRITES) {
    const f = reduced ? 0 : Math.floor(t / 750 + sprite.phase) % 2;
    const rows = sprite.map[f];
    const ox = Math.round(S.x0 + sprite.u * screenWidth);
    const oy = Math.round(S.y0 + sprite.v * screenHeight);
    for (let y = 0; y < rows.length; y++) {
      for (let x = 0; x < rows[y].length; x++) {
        const glyph = rows[y][x];
        if (glyph === '.') continue;
        const j = (oy + y) * W + ox + x;
        // The rounded glass mask clips each sprite at the screen edge.
        if (region[j] === 3) out[j] = PK[sprite.col[glyph]];
      }
    }
  }
}
