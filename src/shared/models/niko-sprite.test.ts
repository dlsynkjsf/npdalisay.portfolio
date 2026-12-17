import { expect, test } from 'vitest'
import { NIKO_H, NIKO_PAL, NIKO_W, nikoRows, type NikoPose } from './niko-sprite'

const poses: NikoPose[] = ['idle', 'runA', 'runB', 'jump', 'duck']

test('every pose is 18×26', () => {
  expect([NIKO_W, NIKO_H]).toEqual([18, 26])
  for (const pose of poses) {
    const rows = nikoRows(pose, false)
    expect(rows).toHaveLength(26)
    for (const row of rows) expect(row).toHaveLength(18)
  }
})

test('palette covers every glyph', () => {
  for (const pose of poses) {
    for (const blink of [false, true]) {
      for (const glyph of nikoRows(pose, blink).join('')) {
        if (glyph !== '.') expect(NIKO_PAL).toHaveProperty(glyph)
      }
    }
  }
})

test('blink changes only the eye row', () => {
  const idle = nikoRows('idle', false)
  const blink = nikoRows('idle', true)
  expect(idle.map((row, index) => row === blink[index] ? -1 : index).filter(index => index >= 0))
    .toEqual([10])
})

test('nikoRows returns the cached arrays', () => {
  for (const pose of poses) {
    for (const blink of [false, true]) expect(nikoRows(pose, blink)).toBe(nikoRows(pose, blink))
  }
  expect(nikoRows('idle', true)).not.toBe(nikoRows('idle', false))
})
