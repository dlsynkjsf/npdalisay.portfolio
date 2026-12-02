import { describe, expect, it } from 'vitest'
import type { ZoneId } from '@/lib/portfolio-data'
import { NIKO_W } from '@/src/shared/models/niko-sprite'
import {
  BLEND,
  STRIP_H,
  catchUpTarget,
  chunkObstacle,
  chunkProp,
  crystalX,
  heightAt,
  markForSectionChange,
  pickZone,
  simulateDecoration,
  zoneAt,
  zoneForSections,
  zoneMix,
  zoneMixInto,
  autoJump,
  liftAt,
  obstaclesNear,
  collapseMarks,
  type ZoneMark,
} from './world'

const ALL: ZoneId[] = ['street', 'shop', 'server', 'campus', 'map', 'save']
const only = (zone: ZoneId): ZoneMark[] => [{ at: -1e9, zone }]

describe('terrain', () => {
  it('heightAt stays within -2..2 and steps by at most 1 between neighbors', () => {
    let previous = heightAt(0)
    for (let x = 0; x <= 20000; x++) {
      const h = heightAt(x)
      expect(Math.abs(h)).toBeLessThanOrEqual(2)
      expect(Math.abs(h - previous)).toBeLessThanOrEqual(1)
      previous = h
    }
  })
})

describe('zones', () => {
  const marks: ZoneMark[] = [{ at: -1e9, zone: 'street' }, { at: 1000, zone: 'shop' }]

  it('zoneMix blends across the band', () => {
    expect(zoneMix(marks, 964).lv).toBe(0)
    expect(zoneMix(marks, 1000).lv).toBe(0.5)
    expect(zoneMix(marks, 1036).lv).toBe(1)
  })

  it('zoneMixInto matches zoneMix and reuses the object', () => {
    const out = { from: 'save' as ZoneId, to: 'save' as ZoneId, lv: 0 }
    for (const wx of [-50, 900, 964, 1000, 1020, 1036, 2000]) {
      expect(zoneMixInto(out, marks, wx)).toBe(out)
      expect(out).toEqual(zoneMix(marks, wx))
    }
  })

  it('pickZone dithers', () => {
    const m = zoneMix(marks, 1000)
    const seen = new Set<ZoneId>()
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) seen.add(pickZone(m, x, y))
    expect(seen).toEqual(new Set(['street', 'shop']))
  })

  it('maps sections to zones, folding education and experience into quests', () => {
    expect(zoneForSections(['top'])).toBeNull()
    expect(zoneForSections(['about'])).toBe('street')
    expect(zoneForSections(['education'])).toBe('campus')
    expect(zoneForSections(['experience', 'projects'])).toBe('map')
    expect(zoneForSections(['quests', 'education'])).toBe('campus')
    expect(zoneForSections([])).toBeNull()
    expect(zoneForSections(['contact'])).toBe('save')
  })

  it('collapses old marks into one that keeps the zone', () => {
    const many: ZoneMark[] = [{ at: -1e9, zone: 'street' }, { at: 100, zone: 'shop' }, { at: 900, zone: 'server' }]
    expect(collapseMarks(many, 1000)).toEqual([{ at: -1e9, zone: 'shop' }, { at: 900, zone: 'server' }])
    expect(collapseMarks(many, 200)).toBe(many)
  })
})

describe('chunks', () => {
  it('are deterministic', () => {
    const m = only('street')
    for (let c = 0; c < 200; c++) {
      expect(chunkObstacle(m, c)).toEqual(chunkObstacle(m, c))
      expect(chunkProp(m, c)).toEqual(chunkProp(m, c))
    }
  })

  it('obstacles keep a gap of at least one empty chunk', () => {
    for (const zone of ALL) {
      const m = only(zone)
      for (let c = 0; c < 600; c++) {
        expect(chunkObstacle(m, c) && chunkObstacle(m, c + 1)).toBeFalsy()
      }
    }
  })

  it('start no earlier than 80 world px', () => {
    for (let c = 0; c * 40 <= 80; c++) expect(chunkObstacle(only('street'), c)).toBeNull()
  })

  it('save zone has no decoration obstacles', () => {
    for (let c = 0; c < 600; c++) expect(chunkObstacle(only('save'), c)).toBeNull()
  })
})

describe('catch-up', () => {
  it('lands in the new zone', () => {
    const marks: ZoneMark[] = [{ at: -1e9, zone: 'street' }, markForSectionChange(1000, 50, 'shop')]
    expect(marks[1].at).toBe(1000 + 50 + 2 * BLEND)
    const center = catchUpTarget(marks, 50) + 50 + 9
    expect(zoneAt(marks, center)).toBe('shop')
    expect(zoneMix(marks, center).lv).toBe(1)
  })

  it('save catch-up stops before the crystal', () => {
    const marks: ZoneMark[] = [{ at: -1e9, zone: 'street' }, markForSectionChange(1000, 64, 'save')]
    const rightEdge = catchUpTarget(marks, 64) + 64 + NIKO_W
    expect(rightEdge).toBeLessThan(crystalX(marks[1]))
  })
})

describe('decoration auto-jump', () => {
  it.each(ALL)('never collides in %s', (zone) => {
    expect(simulateDecoration(only(zone), 0, 20000).collisions).toBe(0)
  })

  it('never collides across zone blends', () => {
    const marks: ZoneMark[] = [{ at: -1e9, zone: 'street' }]
    ALL.forEach((zone, i) => marks.push({ at: 1500 * (i + 1), zone }))
    expect(simulateDecoration(marks, 0, 12000).collisions).toBe(0)
  })

  it('head never clips', () => {
    for (const zone of ALL) {
      expect(simulateDecoration(only(zone), 0, 20000).maxTop).toBeGreaterThanOrEqual(0)
    }
    expect(STRIP_H).toBe(50)
  })
})

describe('liftAt', () => {
  it('matches the array-based reference computation', () => {
    for (const zone of ALL) {
      const m = only(zone)
      for (let wx = 60; wx < 1500; wx++) {
        const ground = heightAt(wx + NIKO_W / 2)
        let expected = 0
        for (const o of obstaclesNear(m, wx, 40)) {
          const arc = autoJump([o], wx)
          if (arc > 0) expected = Math.max(expected, arc + Math.max(0, heightAt(o.x + 3) - ground))
        }
        expect(liftAt(m, wx)).toBe(expected)
      }
    }
  })
})
