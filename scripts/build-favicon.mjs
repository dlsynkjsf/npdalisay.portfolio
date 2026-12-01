import { writeFileSync } from 'node:fs'
import { encodePng } from './png.mjs'

const cabinet = [
  '................',
  '....IIIIIIII....',
  '...IBBBBBBBODI..',
  '...IBBBBBBBODDI.',
  '...IIIIIIIIODDI.',
  '...IOCCCCCIODDI.',
  '...IOCDCCCIODDI.',
  '...IOCCCDCIODDI.',
  '...IOCCCCCIODDI.',
  '..IOIIIIIIODDDI.',
  '..IBDBBBDBIDDDI.',
  '..IIIIIIIIIDDDI.',
  '..IOOOOOOOIDDDI.',
  '..IOOOOOOOIDDDI.',
  '..IIIIIIIIIIII..',
  '................',
]

const palette = {
  '.': [0, 0, 0, 0],
  I: [0x17, 0x18, 0x17, 255],
  O: [0x8b, 0x34, 0x2f, 255],
  D: [0x63, 0x25, 0x21, 255],
  B: [0x9d, 0xad, 0xb3, 255],
  C: [0xee, 0xe8, 0xd8, 255],
}

for (const [scale, filename] of [[4, 'favicon.png'], [2, 'favicon-32.png']]) {
  const size = cabinet.length * scale
  const rgba = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    const row = cabinet[Math.floor(y / scale)]
    for (let x = 0; x < size; x++) {
      rgba.set(palette[row[Math.floor(x / scale)]], (y * size + x) * 4)
    }
  }
  writeFileSync(new URL('../public/' + filename, import.meta.url), encodePng(size, size, rgba))
}
