import { NIKO_W } from '@/src/shared/models/niko-sprite';
import type { RGB, SpritePalette } from '@/src/shared/models/pixel';
import { PAL } from '@/src/shared/models/pixel';
import { hash } from '@/src/shared/models/hash';
import { CHUNK, heightAt } from './world';

export type Hazard = {
  rows: readonly string[];
  pal: SpritePalette;
  blink?: { glyph: string; a: RGB; b: RGB };
};

const crate = (() => {
  const rows = ['..O...O...O..', '.OXO.OXO.OXO.', 'OOOOOOOOOOOOO'];
  for (let y = 0; y < 9; y++) {
    let r = 'O';
    for (let x = 0; x < 11; x++) r += (x + y) % 6 < 3 ? 'X' : 'W';
    rows.push(r + 'O');
  }
  rows.push('OOOOOOOOOOOOO');
  return rows;
})();

const P = {
  O: PAL.ink,
  X: PAL.ox,
  x: PAL.oxd,
  W: PAL.raised,
  B: PAL.bgd,
  D: PAL.bgd,
  L: PAL.raised,
};

/** Ground hazards and a low-flying drone, in red and cream with an ink outline. */
export const HAZARDS: Record<string, Hazard> = {
  drone: {
    rows: [
      'OOOOOOOOO...OOOOOOOOO',
      'WWWWOWWWW...WWWWOWWWW',
      '....O...........O....',
      '...OO..OOOOOOO..OO...',
      '...OOOOXXXXXXXOOOO...',
      '....OXXXWWWWWXXXO....',
      '.....OXXXWWWXXXO.....',
      '......OXXXWXXXO......',
      '.......OOOOOOO.......',
      '......OO.....OO......',
    ],
    pal: P,
    blink: { glyph: 'W', a: PAL.raised, b: PAL.oxs },
  },
  bug: {
    rows: [
      '..O..........O..',
      '...O........O...',
      '...OOOOOOOOOO...',
      '..OXXXXXXXXXXO..',
      '.OXXXXXXXXXXXXO.',
      '.OXOOXXXXXXOOXO.',
      'OXXWWOXXXXOWWXXO',
      'OXXWOOXXXXOOWXXO',
      'OXXWWWXXXXWWWXXO',
      'OXXXXXXXXXXXXXXO',
      'OXXXOWOWOWOWOXXO',
      '.OxxxxxxxxxxxxO.',
      '..OOOOOOOOOOOO..',
      '.O.O..O..O..O.O.',
      'O..O.O....O.O..O',
    ],
    pal: P,
  },
  cone: {
    rows: [
      '....OOO....',
      '...OXXXO...',
      '...OXXXO...',
      '..OWWWWWO..',
      '..OWWWWWO..',
      '.OXXXXXXXO.',
      '.OXXXXXXXO.',
      '.OXXXXXXXO.',
      'OWWWWWWWWWO',
      'OWWWWWWWWWO',
      'OXXXXXXXXXO',
      'OXXXXXXXXXO',
      'OOOOOOOOOOO',
    ],
    pal: P,
  },
  error: {
    rows: [
      '......OOOO......',
      '..O..OXXXXO..O..',
      '...OOXXXXXXOO...',
      '..OXXXXLLXXXXO..',
      '.OXXXXXLLXXXXXO.',
      'OOXXXXLLLLXXXXOO',
      '.OXXXXLLLLXXXXO.',
      'OOXXXXLLLLXXXXOO',
      '.OXXXXLLLLXXXXO.',
      'OOXXXXXLLXXXXXOO',
      '.OXXXXXLLXXXXXO.',
      'OOXXXXXXXXXXXXOO',
      '.OXXXXXLLXXXXXO.',
      'OOXXXXXLLXXXXXOO',
      '..OOXXXXXXXXOO..',
      '...O..OOOO..O...',
    ],
    pal: P,
    blink: { glyph: 'L', a: PAL.raised, b: PAL.oxs },
  },
  crate: { rows: crate, pal: P },
  book: {
    rows: [
      'OO..........OO',
      '.OO........OO.',
      '.OOOOOOOOOOOO.',
      'OXXXXXXXXXXXXO',
      'OXWWOXXXXWWOXO',
      'OXWWOXXXXWWOXO',
      'OXXOWOWOWOXXXO',
      'OOOOOOOOOOOOOO',
      'OBBBBBBBBBBBWO',
      'OOOOOOOOOOOOOO',
      'OxxxxxxxxxxxWO',
      'OOOOOOOOOOOOOO',
    ],
    pal: P,
  },
  lock: {
    rows: [
      '...OOOOOO...',
      '..ODDDDDDO..',
      '..OD....DO..',
      '..OD....DO..',
      '..OD....DO..',
      '.OOOOOOOOOO.',
      'OXXXXXXXXXXO',
      'OXOOXXXXOOXO',
      'OXWOXXXXOWXO',
      'OXWOXXXXOWXO',
      'OXXXXOOXXXXO',
      'OXXXXOOXXXXO',
      'OxxxxxOxxxxO',
      'OOOOOOOOOOOO',
    ],
    pal: P,
  },
};

export const HAZARD_KINDS: Record<string, readonly string[]> = {
  street: ['bug', 'cone', 'bug'],
  shop: ['crate', 'bug'],
  server: ['error', 'bug', 'error'],
  campus: ['book', 'bug', 'book'],
  map: ['lock', 'bug', 'lock'],
  save: [],
};
export const CHEVRON: Hazard = {
  rows: [
    'OOO.....OOO',
    'OXXO...OXXO',
    '.OXXO.OXXO.',
    '..OXXOXXO..',
    '...OXXXO...',
    '....OXO....',
    '.....O.....',
  ],
  pal: { O: PAL.ink, X: PAL.ox },
};

export function blinkPals(
  h: Hazard,
): readonly [SpritePalette, SpritePalette] | null {
  if (!h.blink) return null;
  return [
    { ...h.pal, [h.blink.glyph]: h.blink.b },
    { ...h.pal, [h.blink.glyph]: h.blink.a },
  ];
}

/** Anchor Niko at 18% of the viewport in both physics and rendering. */
export const playerX = (width: number) => Math.round(width * 0.18);
/** Decoration auto-jump arc length in world px. */
const JUMP_SPAN = 64;

export type PlacedHazard = {
  x: number;
  kind: string;
  w: number;
  h: number;
  bottom: number;
};

export const createHazard = (x: number, kind: string): PlacedHazard => ({
  x,
  kind,
  bottom: kind === 'drone' ? 20 : heightAt(x + 3),
  w: HAZARDS[kind].rows[0].length,
  h: HAZARDS[kind].rows.length,
});

/** Decoration hazards for the idle scene: at most one per chunk, never in neighbouring chunks. */
export function hazardsIn(
  from: number,
  to: number,
  kindAt: (x: number) => readonly string[],
): PlacedHazard[] {
  const out: PlacedHazard[] = [];
  const raw = (k: number) => k * CHUNK > 80 && hash(k * 13 + 5) < 0.5;
  for (let c = Math.floor(from / CHUNK) - 1; c * CHUNK < to; c++) {
    if (!raw(c) || raw(c - 1)) continue;
    const x = c * CHUNK + 6 + Math.round(hash(c * 17) * 18);
    const kinds = kindAt(x);
    if (!kinds.length) continue;
    out.push(createHazard(x, kinds[Math.floor(hash(c * 19) * kinds.length)]));
  }
  return out;
}

export function decorLift(
  hazards: readonly PlacedHazard[],
  nikoWorldX: number,
): number {
  const half = JUMP_SPAN / 2;
  const ground = heightAt(nikoWorldX + 9);
  let lift = 0;
  for (const o of hazards) {
    const dx = o.x + o.w / 2 - (nikoWorldX + NIKO_W / 2);
    if (Math.abs(dx) >= half) continue;
    const arc = Math.round(
      (o.h + 8) * Math.sin((Math.PI * (half - dx)) / JUMP_SPAN),
    );
    lift = Math.max(lift, arc + Math.max(0, o.bottom - ground));
  }
  return lift;
}
