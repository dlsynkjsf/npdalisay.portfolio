import type { SpritePalette } from './pixel'

export const NIKO_W = 18
export const NIKO_H = 26

export type NikoPose = 'idle' | 'runA' | 'runB' | 'jump'

export const NIKO_PAL: SpritePalette = {
  O: [23,24,23], H: [34,34,33], h: [74,74,71], S: [222,176,150], s: [185,138,114], B: [23,24,23],
  G: [99,37,33], E: [23,24,23], W: [247,241,227], m: [168,112,94],
  C: [247,241,227], c: [220,213,196], K: [23,24,23], k: [58,59,57], P: [47,48,46], F: [99,37,33],
}
const HEAD = [
  '.....OO.OOO.OO....',
  '....OHHOHHHOHHO...',
  '...OHHHHHHHHHHHO..',
  '..OHHHhHHHHhHHHHO.',
  '..OHHHHHHHHHHHHHO.',
  '..OHHHHHHHHHHHHHO.',
  '..OHHHHHHHHHHHHHO.',
  '..OHSHHSHSHHSHSHO.',
  '..OSBBBSSSSSBBBSO.',
  '..OGGGGGGGGGGGGGO.',
  '.OSGWSEGSSSGWSEGSO',
  '.OSGSSSGSSSGSSSGSO',
  '..OGGGGGSSSGGGGGO.',
  '..OSSSSSmmmSSSSSO.',
  '...OSSSSSSSSSSSO..',
  '....OOOOSSSOOOO...',
  '...OCCCcKKcCCCO...',
  '..OCCCCCKKCCCCCO..',
]
const BLINK_ROW = '.OSGSEEGSSSGSEEGSO'
const ARMS = ['.OSOCCCCKKCCCCOSO.', '.OSOcCCCKKCCCcOSO.', '..OOCCCCkKCCCCOO..']
const LEGS: Record<NikoPose, readonly string[]> = {
  idle: ['...OPPPPPPPPPPO...', '...OPPPPOOPPPPO...', '...OPPPO..OPPPO...', '..OFFFFO..OFFFFO..', '..OOOOOO..OOOOOO..'],
  runA: ['...OPPPPPPPPPPO...', '..OPPPPO.OPPPPO...', '.OPPPO....OPPPO...', 'OFFFO......OFFFFO.', 'OOOO.......OOOOOO.'],
  runB: ['...OPPPPPPPPPPO...', '....OPPPPPPPPO....', '.....OPPPOPPO.....', '....OFFFFOFFFO....', '....OOOOOOOOOO....'],
  jump: ['...OPPPPPPPPPPO...', '..OPPPPPOOPPPPPO..', '..OFFFFO..OFFFFO..', '..OOOOOO..OOOOOO..', '..................'],
}

function buildRows(pose: NikoPose, blink: boolean): readonly string[] {
  const head = HEAD.slice()
  if (blink) head[10] = BLINK_ROW
  return Object.freeze([...head, ...ARMS, ...LEGS[pose]])
}

const ROW_CACHE: Record<NikoPose, readonly [readonly string[], readonly string[]]> = {
  idle: [buildRows('idle', false), buildRows('idle', true)],
  runA: [buildRows('runA', false), buildRows('runA', true)],
  runB: [buildRows('runB', false), buildRows('runB', true)],
  jump: [buildRows('jump', false), buildRows('jump', true)],
}

/** Cached, frozen rows: the same array comes back for the same pose and blink state. */
export function nikoRows(pose: NikoPose, blink: boolean): readonly string[] {
  return ROW_CACHE[pose][blink ? 1 : 0]
}
