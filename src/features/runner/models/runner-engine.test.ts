import { describe, expect, it } from 'vitest'
import { RunnerEngine } from './runner-engine'
import { catchUpTarget } from './world'

const engine = () => new RunnerEngine(3, 86)

describe('RunnerEngine', () => {
  it('moves the world by scroll distance in either direction', () => {
    const e = engine()
    e.scroll(480, 0)
    e.scroll(-480, 10)
    expect(e.world).toBeCloseTo(200)
    expect(e.isMoving(100)).toBe(true)
    expect(e.isMoving(400)).toBe(false)
  })

  it('auto-runs into a new zone and stops at the catch-up point', () => {
    const e = engine()
    e.setZone('shop', false)
    const target = catchUpTarget(e.marks, e.nikoX)
    e.advance(100000, 0)
    expect(e.world).toBe(target)
  })

  it('never passes the save crystal stop', () => {
    const e = engine()
    e.setZone('save', false)
    const target = catchUpTarget(e.marks, e.nikoX)
    e.scroll(1e6, 0)
    expect(e.world).toBe(target)
  })

  it('enables followers once the server room is reached', () => {
    const e = engine()
    e.setZone('server', false)
    expect(e.followers).toBe(false)
    e.advance(100000, 0)
    expect(e.followers).toBe(true)
    e.setZone('campus', false)
    expect(e.followers).toBe(true)
  })

  it('swaps zones instantly for reduced motion', () => {
    const e = engine()
    e.setZone('map', true)
    expect(e.marks).toEqual([{ at: -1e9, zone: 'map' }])
  })

  it('collapses marks that scrolled far behind', () => {
    const e = engine()
    for (const zone of ['shop', 'server', 'campus'] as const) {
      e.setZone(zone, false)
      e.advance(100000, 0)
    }
    e.scroll(5000, 0)
    e.setZone('map', false)
    expect(e.marks.length).toBeLessThanOrEqual(3)
    expect(e.marks[0].at).toBe(-1e9)
  })
})
