import { expect, test, vi } from 'vitest'
import { SOUND_CUES } from './sound-cues'
import { createSoundEngine } from './sound-engine'

function fakeAudio() {
  const start = vi.fn()
  const createOscillator = vi.fn(() => ({
    frequency: { setValueAtTime: vi.fn() },
    connect: vi.fn(),
    start,
    stop: vi.fn(),
  }))
  const createGain = vi.fn(() => ({
    gain: {
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
  }))
  const context = { currentTime: 10, createOscillator, createGain, destination: {} }
  return { context: context as unknown as AudioContext, createOscillator, start }
}

test('one oscillator per tone', () => {
  const { context, createOscillator } = fakeAudio()
  createSoundEngine(context).play('start')
  expect(createOscillator).toHaveBeenCalledTimes(SOUND_CUES.start.length)
})

test('start times offset from currentTime', () => {
  const { context, start } = fakeAudio()
  createSoundEngine(context).play('start')
  for (const [index, { startMs }] of SOUND_CUES.start.entries()) {
    expect(start).toHaveBeenNthCalledWith(index + 1, 10 + startMs / 1000)
  }
})
