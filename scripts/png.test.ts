import { expect, test } from 'vitest'
import { encodePng } from './png.mjs'

test('encodes a valid PNG header', () => {
  const png = encodePng(2, 2, new Uint8Array(16))
  expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10])
  expect(png.toString('ascii', 12, 16)).toBe('IHDR')
  expect(png.readUInt32BE(16)).toBe(2)
  expect(png.readUInt32BE(20)).toBe(2)
})
