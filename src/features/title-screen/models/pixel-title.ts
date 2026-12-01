import { clamp, PK } from '@/src/shared/models/pixel';

export function styleTitleMask(
  mask: Uint8Array,
  w: number,
  h: number,
  lineTops: readonly number[],
  ascent: number,
): Uint32Array {
  const pixels = new Uint32Array(w * h);
  const at = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < w && y < h ? mask[y * w + x] : 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (at(x - 2, y - 2) || at(x - 1, y - 2) || at(x - 2, y - 1)) {
        pixels[y * w + x] = PK.oxs;
      }
    }
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (at(x, y)) continue;
      if (
        at(x - 1, y) ||
        at(x + 1, y) ||
        at(x, y - 1) ||
        at(x, y + 1) ||
        at(x - 1, y - 1) ||
        at(x + 1, y - 1) ||
        at(x - 1, y + 1) ||
        at(x + 1, y + 1)
      ) {
        pixels[y * w + x] = PK.ink;
      }
    }
  }

  for (let y = 0; y < h; y++) {
    const top = lineTops.find(
      (lineTop) => y >= lineTop - 1 && y < lineTop + ascent + 1,
    );
    const relativeY = top === undefined ? 1 : (y - top) / ascent;
    const fill = relativeY < 0.5 ? PK.ox : PK.oxd;
    for (let x = 0; x < w; x++) {
      if (at(x, y)) pixels[y * w + x] = at(x, y - 1) ? fill : PK.oxs;
    }
  }

  return pixels;
}

export function titleFontSize(
  screenWArt: number,
  screenHArt: number,
  portrait: boolean,
  width10: number,
): number {
  const byWidth = Math.round((screenWArt * (portrait ? 0.66 : 0.4)) / width10);
  const byHeight = Math.floor((screenHArt * 0.4 - 8) / 16);
  return 10 * clamp(Math.min(byWidth, byHeight), 2, 6);
}
