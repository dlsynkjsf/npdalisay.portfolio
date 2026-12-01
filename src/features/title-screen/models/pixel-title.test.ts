import { describe, expect, it } from 'vitest';
import { PK } from '@/src/shared/models/pixel';
import { styleTitleMask, titleFontSize } from './pixel-title';

function styledBlock() {
  const mask = new Uint8Array(12 * 12);
  for (let y = 4; y < 8; y++) mask.fill(1, y * 12 + 4, y * 12 + 8);
  const pixels = styleTitleMask(mask, 12, 12, [4], 4);
  return (x: number, y: number) => pixels[y * 12 + x] | 0;
}

describe('styleTitleMask', () => {
  it('outline rings the glyph', () => {
    const pixel = styledBlock();
    expect(pixel(3, 4)).toBe(PK.ink);
    expect(pixel(8, 8)).toBe(PK.ink);
  });

  it('top edge highlights', () => {
    expect(styledBlock()(5, 4)).toBe(PK.oxs);
  });

  it('two-tone fill', () => {
    const pixel = styledBlock();
    expect(pixel(5, 5)).toBe(PK.ox);
    expect(pixel(5, 7)).toBe(PK.oxd);
  });

  it('shadow sits below-right', () => {
    expect(styledBlock()(9, 9)).toBe(PK.oxs);
  });
});

describe('titleFontSize', () => {
  it('fits landscape and portrait screens in whole steps of 10 art pixels', () => {
    expect(titleFontSize(252, 155, false, 33)).toBe(30);
    expect(titleFontSize(114, 210, true, 33)).toBe(20);
    expect(titleFontSize(1000, 1000, false, 33)).toBe(60);
    for (let width = 100; width <= 1000; width += 17) {
      expect(titleFontSize(width, 300, false, 33) % 10).toBe(0);
      expect(titleFontSize(width, 300, true, 33) % 10).toBe(0);
    }
  });
});
