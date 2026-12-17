export type RGB = readonly [number, number, number]

export const PAL: Record<
  'ink' | 'paper' | 'raised' | 'pdeep' | 'ox' | 'oxd' | 'oxs' | 'oxdeep' | 'bg' | 'bgd' | 'bgdeep',
  RGB
> = {
  ink: [0x17, 0x18, 0x17],
  paper: [0xee, 0xe8, 0xd8],
  raised: [0xf7, 0xf1, 0xe3],
  pdeep: [0xdc, 0xd5, 0xc4],
  ox: [0x8b, 0x34, 0x2f],
  oxd: [0x63, 0x25, 0x21],
  oxs: [0xd5, 0xa4, 0x9a],
  oxdeep: [0x3f, 0x17, 0x15],
  bg: [0x9d, 0xad, 0xb3],
  bgd: [0x6f, 0x83, 0x89],
  bgdeep: [0x4f, 0x62, 0x68],
}

export function pack([r, g, b]: RGB): number {
  return (255 << 24) | (b << 16) | (g << 8) | r
}

export const PK = Object.fromEntries(
  Object.entries(PAL).map(([key, rgb]) => [key, pack(rgb)]),
) as Record<keyof typeof PAL, number>

export const BAYER4: readonly number[] = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

export function dith(x: number, y: number, level: number): boolean {
  return level * 16 > BAYER4[(y & 3) * 4 + (x & 3)] + 0.5
}

export function mix(x: number, y: number, a: number, b: number, level: number): number {
  return dith(x, y, level) ? b : a
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v))
}

export function frac(v: number): number {
  return v - Math.floor(v)
}

export type Rect = { x0: number; y0: number; x1: number; y1: number }

export function grow(r: Rect, d: number): Rect {
  return { x0: r.x0 - d, y0: r.y0 - d, x1: r.x1 + d, y1: r.y1 + d }
}

export function inRoundRect(x: number, y: number, r: Rect, radius: number): boolean {
  if (x < r.x0 || x >= r.x1 || y < r.y0 || y >= r.y1) return false
  const cx = x < r.x0 + radius ? r.x0 + radius : x >= r.x1 - radius ? r.x1 - radius - 1 : x
  const cy = y < r.y0 + radius ? r.y0 + radius : y >= r.y1 - radius ? r.y1 - radius - 1 : y
  const dx = x - cx
  const dy = y - cy
  return dx * dx + dy * dy <= radius * radius + radius * 0.6
}

export type SpritePalette = Record<string, RGB>

export function paintSprite(
  buf: Uint32Array,
  bufW: number,
  rows: readonly string[],
  ox: number,
  oy: number,
  pal: SpritePalette,
): void {
  for (let y = 0; y < rows.length; y++) {
    const py = oy + y
    if (py < 0 || py * bufW >= buf.length) continue
    const row = rows[y]
    for (let x = 0; x < row.length; x++) {
      const glyph = row[x]
      if (glyph === '.' || !Object.hasOwn(pal, glyph)) continue
      const px = ox + x
      if (px < 0 || px >= bufW) continue
      const index = py * bufW + px
      if (index < buf.length) buf[index] = pack(pal[glyph])
    }
  }
}

/** Blends packed colour `c` toward `tone` by `k` (0 keeps `c`, 1 gives `tone`). Transparent pixels stay transparent. */
export function blendPacked(c: number, tone: number, k: number): number {
  if (c >>> 24 === 0) return c
  const at = (v: number, shift: number) => (v >>> shift) & 255
  const ch = (shift: number) => Math.round(at(c, shift) + (at(tone, shift) - at(c, shift)) * k)
  return ((255 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0
}
