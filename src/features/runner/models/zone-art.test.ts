import { describe, expect, it } from 'vitest'
import type { ZoneId } from '@/lib/portfolio-data'
import { PAL, type RGB } from '@/src/shared/models/pixel'
import { OBSTACLE_SPRITES, PROP_SPRITES, SAVE_CRYSTAL, ZONES, type RunnerSprite } from './zone-art'

const ids = Object.keys(ZONES) as ZoneId[]
const artOnly: RGB[] = [
  [0x3f, 0x17, 0x15], [0x4f, 0x62, 0x68], [0xde, 0xb0, 0x96], [0xb9, 0x8a, 0x72],
  [0x22, 0x22, 0x21], [0x2a, 0x2b, 0x29], [0x2f, 0x30, 0x2e], [0xa8, 0x70, 0x5e],
]
const allowed = new Set([...Object.values(PAL), ...artOnly].map((c) => c.join(',')))

const sprites: (readonly [string, RunnerSprite])[] = [
  ...Object.entries(OBSTACLE_SPRITES),
  ...Object.entries(PROP_SPRITES),
  ...SAVE_CRYSTAL.frames.map((rows, i) => [`crystal-${i}`, { rows, pal: SAVE_CRYSTAL.pal }] as const),
]

describe('zone art', () => {
  it.each(ids)('%s defines art', (id) => {
    const zone = ZONES[id]
    expect(zone.ground).toBeTruthy()
    expect(zone.far).toBeTruthy()
    expect(zone.props.length).toBeGreaterThanOrEqual(2)
    expect(zone.gameObstacles.length).toBeGreaterThan(0)
    if (id === 'save') expect(zone.obstacles).toEqual([])
    else expect(zone.obstacles.length).toBeGreaterThan(0)
    for (const kind of zone.props) expect(PROP_SPRITES[kind], `${id} prop ${kind}`).toBeDefined()
    for (const kind of zone.obstacles) expect(OBSTACLE_SPRITES[kind], `${id} obstacle ${kind}`).toBeDefined()
    for (const kind of zone.gameObstacles) expect(OBSTACLE_SPRITES[kind], `${id} game obstacle ${kind}`).toBeDefined()
  })

  it('save keeps the game obstacle pair', () => {
    expect(ZONES.save.gameObstacles).toEqual(['bug', 'error'])
  })

  it.each(sprites)('%s is rectangular', (_name, sprite) => {
    const width = sprite.rows[0].length
    for (const row of sprite.rows) expect(row.length).toBe(width)
  })

  it.each(sprites)('%s uses only palette colors', (_name, sprite) => {
    const colors = [...Object.values(sprite.pal), ...(sprite.blink ? [sprite.blink.a, sprite.blink.b] : [])]
    for (const color of colors) expect(allowed.has(color.join(','))).toBe(true)
    for (const row of sprite.rows) {
      for (const glyph of row) if (glyph !== '.') expect(Object.hasOwn(sprite.pal, glyph)).toBe(true)
    }
  })
})
