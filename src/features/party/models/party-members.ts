import { commandCenter, party, type PartyMember } from '@/lib/portfolio-data';
import { PAL, type SpritePalette } from '@/src/shared/models/pixel';

/** The four AI members, then Paseo, the orchestrator they run from. */
export const MEMBERS: readonly PartyMember[] = [...party, commandCenter];

/** Paseo's console glyph as a 16x16 tile in the same rounded, outlined style as the AI logo tiles. */
export const PASEO_TILE = [
  '..OOOOOOOOOOOO..',
  '.OHHHHHHHHHHHHO.',
  'OHBBBBBBBBBBBBBO',
  'OBBBBBBBBBBBBBBO',
  'OBBBRBBBBBBBBBBO',
  'OBBBBRBBBBBBBBBO',
  'OBBBBBRBBBBBBBBO',
  'OBBBBRBBBBBBBBBO',
  'OBBBRBBBRRRRBBBO',
  'OBBBBBBBBBBBBBBO',
  'OBBBBBBBBBBBBBBO',
  'OBBBBBBBBBBBBBBO',
  'OBBBBBBBBBBBBBBO',
  'OBBBBBBBBBBBBBBO',
  '.ODDDDDDDDDDDDO.',
  '..OOOOOOOOOOOO..',
] as const;

export const PASEO_PAL: SpritePalette = {
  O: PAL.ink,
  H: [95, 118, 125],
  B: PAL.bgdeep,
  D: [58, 77, 82],
  R: PAL.raised,
};

/** Summary card number, e.g. "No.01". */
export function slotLabel(index: number): string {
  return `No.${String(index + 1).padStart(2, '0')}`;
}

/** The app or harness a member runs in; members used directly run under their own name. */
export function toolName(member: PartyMember): string {
  return member.via ?? member.name;
}
