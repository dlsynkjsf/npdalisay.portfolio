export const DIGITS: Record<string, readonly string[]> = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
};

export function drawNumber(
  buf: Uint32Array,
  W: number,
  text: string,
  x: number,
  y: number,
  color: number,
): void {
  for (const character of text) {
    const rows = DIGITS[character];
    if (rows) {
      for (let row = 0; row < rows.length; row++) {
        const py = y + row;
        if (py < 0 || py * W >= buf.length) continue;
        for (let column = 0; column < 3; column++) {
          const px = x + column;
          if (px >= 0 && px < W && rows[row][column] === '1')
            buf[py * W + px] = color;
        }
      }
    }
    x += 4;
  }
}
