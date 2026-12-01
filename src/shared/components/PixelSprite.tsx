import { useEffect, useRef } from 'react'
import { paintSprite, type SpritePalette } from '@/src/shared/models/pixel'

type PixelSpriteProps = {
  rows: readonly string[]
  palette: SpritePalette
  scale: number
  className?: string
  label?: string
}

export function PixelSprite({ rows, palette, scale, className, label }: PixelSpriteProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageRef = useRef<{ image: ImageData; pixels: Uint32Array } | null>(null)
  const width = rows.reduce((max, row) => Math.max(max, row.length), 0)
  const height = rows.length

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx || !width || !height) return

    let frame = imageRef.current
    if (!frame || frame.image.width !== width || frame.image.height !== height) {
      const image = ctx.createImageData(width, height)
      frame = { image, pixels: new Uint32Array(image.data.buffer) }
      imageRef.current = frame
    }
    frame.pixels.fill(0)
    paintSprite(frame.pixels, width, rows, 0, 0, palette)
    ctx.putImageData(frame.image, 0, 0)
  }, [width, height, rows, palette])

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={className}
      style={{ width: width * scale, height: height * scale, imageRendering: 'pixelated' }}
      aria-hidden={label === undefined ? true : undefined}
      role={label === undefined ? undefined : 'img'}
      aria-label={label}
    />
  )
}
