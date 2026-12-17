import { expect, test } from 'vitest'
import { blendPacked, dith, inRoundRect, pack, paintSprite } from './pixel'

const block = (level: number) =>
  Array.from({ length: 16 }, (_, i) => dith(i % 4, Math.floor(i / 4), level))

test('pack is ABGR', () => {
  expect(pack([1, 2, 3]) >>> 0).toBe(0xff030201)
})

test('dith extremes', () => {
  expect(block(0)).toEqual(Array(16).fill(false))
  expect(block(1)).toEqual(Array(16).fill(true))
})

test('dith half', () => {
  expect(block(0.5).filter(Boolean)).toHaveLength(8)
})

test('inRoundRect cuts corners', () => {
  const rect = { x0: 0, y0: 0, x1: 10, y1: 10 }
  expect(inRoundRect(0, 0, rect, 3)).toBe(false)
  expect(inRoundRect(5, 0, rect, 3)).toBe(true)
  expect(inRoundRect(9, 9, rect, 3)).toBe(false)
})

test('paintSprite clips safely', () => {
  const buffer = new Uint32Array(9)
  const palette = { X: [1, 2, 3] } as const
  const color = 0xff030201

  paintSprite(buffer, 3, ['XXXX', 'XXXX', 'XXX.', 'XX?X'], -2, -2, palette)
  expect([...buffer]).toEqual([color, 0, 0, 0, color, 0, 0, 0, 0])

  paintSprite(buffer, 3, ['XX', 'XX'], 2, 2, palette)
  paintSprite(buffer, 3, ['X'], 3, 3, palette)
  expect([...buffer]).toEqual([color, 0, 0, 0, color, 0, 0, 0, color])
})

test('blendPacked moves a colour toward the tone and keeps transparency', () => {
  const black = pack([0, 0, 0]);
  const white = pack([255, 255, 255]);
  expect(blendPacked(white, black, 0)).toBe(white >>> 0);
  expect(blendPacked(white, black, 1)).toBe(black >>> 0);
  expect(blendPacked(white, black, 0.5)).toBe(pack([128, 128, 128]) >>> 0);
  expect(blendPacked(0, white, 0.5)).toBe(0);
});
