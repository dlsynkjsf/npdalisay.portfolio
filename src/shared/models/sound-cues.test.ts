import { expect, test } from 'vitest'
import { cueDurationMs, SOUND_CUES } from './sound-cues'

test('every cue has 0 < gain <= 0.12', () => {
  for (const tones of Object.values(SOUND_CUES)) {
    for (const { gain } of tones) {
      expect(gain).toBeGreaterThan(0)
      expect(gain).toBeLessThanOrEqual(0.12)
    }
  }
})

test('every cue finishes within 900ms', () => {
  for (const cue of Object.keys(SOUND_CUES) as (keyof typeof SOUND_CUES)[]) {
    const end = Math.max(...SOUND_CUES[cue].map(({ startMs, durationMs }) => startMs + durationMs))
    expect(cueDurationMs(cue)).toBe(end)
    expect(end).toBeLessThanOrEqual(900)
  }
})

test('spark is quiet', () => {
  for (const { gain } of SOUND_CUES.spark) {
    expect(gain).toBeLessThanOrEqual(0.04)
  }
})

test('start is an ascending arpeggio', () => {
  const tones = SOUND_CUES.start
  expect(tones.length).toBeGreaterThanOrEqual(3)
  for (let i = 1; i < tones.length; i++) {
    expect(tones[i].frequency).toBeGreaterThan(tones[i - 1].frequency)
  }
})

test('error and hit fall in pitch', () => {
  for (const tones of [SOUND_CUES.error, SOUND_CUES.hit]) {
    expect(tones.at(-1)!.frequency).toBeLessThan(tones[0].frequency)
  }
})

test('boing falls in pitch', () => {
  const tones = SOUND_CUES.boing
  expect(tones.at(-1)!.frequency).toBeLessThan(tones[0].frequency)
})
