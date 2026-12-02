import { describe, expect, it } from 'vitest'
import { composeRunnerFrame, createRunnerScratch } from './runner-frame'
import { STRIP_H, type ZoneMark } from './world'

const W = 200
const marks: ZoneMark[] = [
  { at: -1e9, zone: 'street' },
  { at: 300, zone: 'server' },
]
const state = { world: 250, marks, moving: true, t: 1234, reduced: false, followers: true }

describe('composeRunnerFrame', () => {
  it('draws the same frame with a fresh or a reused scratch', () => {
    const fresh = new Uint32Array(W * STRIP_H)
    composeRunnerFrame(fresh, W, state, createRunnerScratch(W))
    const scratch = createRunnerScratch(W)
    composeRunnerFrame(new Uint32Array(W * STRIP_H), W, { ...state, world: 900, t: 50 }, scratch)
    const reused = new Uint32Array(W * STRIP_H)
    composeRunnerFrame(reused, W, state, scratch)
    expect(reused).toEqual(fresh)
  })

  it('grows an undersized scratch', () => {
    const out = new Uint32Array(W * STRIP_H)
    expect(() => composeRunnerFrame(out, W, state, createRunnerScratch())).not.toThrow()
  })

  it('keeps Niko eyes open in the static reduced-motion frame', () => {
    const reduced = new Uint32Array(W * STRIP_H)
    composeRunnerFrame(reduced, W, { ...state, t: 0, reduced: true, followers: false }, createRunnerScratch(W))
    // At t = 0 a normal frame blinks, so the reduced frame must differ (eyes open).
    const blinking = new Uint32Array(W * STRIP_H)
    composeRunnerFrame(blinking, W, { ...state, t: 0, moving: false, followers: false }, createRunnerScratch(W))
    expect(reduced).not.toEqual(blinking)
  })
})
