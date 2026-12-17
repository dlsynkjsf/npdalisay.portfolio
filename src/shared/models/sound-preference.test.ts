import { expect, test } from 'vitest'
import { readSoundPreference, writeSoundPreference } from './sound-preference'

test('defaults to off', () => {
  expect(readSoundPreference()).toBe(false)
  for (const value of [null, 'off', 'yes']) {
    expect(readSoundPreference({ getItem: () => value })).toBe(false)
  }
})

test('reads on', () => {
  expect(readSoundPreference({ getItem: () => 'on' })).toBe(true)
})

test('survives storage errors', () => {
  function unavailable(): never {
    throw new Error('Storage unavailable')
  }

  expect(readSoundPreference({ getItem: unavailable })).toBe(false)
  expect(() => writeSoundPreference({ setItem: unavailable }, true)).not.toThrow()
})

test("round-trips 'on'/'off' under 'arcade-sound'", () => {
  const values = new Map<string, string>()
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
  }

  writeSoundPreference(storage, true)
  expect(values.get('arcade-sound')).toBe('on')
  expect(readSoundPreference(storage)).toBe(true)

  writeSoundPreference(storage, false)
  expect(values.get('arcade-sound')).toBe('off')
  expect(readSoundPreference(storage)).toBe(false)
})
