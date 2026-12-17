import { useEffect, useRef } from 'react'
import { AI_MARK_PATHS, AI_TILE_COLORS, type AiMarkId } from '@/src/shared/models/ai-marks'
import { inRoundRect, pack, PAL, PK } from '@/src/shared/models/pixel'

type PixelLogoTileProps = {
  mark: AiMarkId
  size: number
  scale: number
  className?: string
}

export function PixelLogoTile({ mark, size, scale, className }: PixelLogoTileProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageRef = useRef<{ image: ImageData; pixels: Uint32Array } | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || size < 1) return

    let frame = imageRef.current
    if (!frame || frame.image.width !== size) {
      const image = ctx.createImageData(size, size)
      frame = { image, pixels: new Uint32Array(image.data.buffer) }
      imageRef.current = frame
    }
    const { image, pixels } = frame
    pixels.fill(0)

    const { bg, fg } = AI_TILE_COLORS[mark]
    const [r, g, b] = PAL[bg]
    const lighter = pack([Math.min(255, r + 28), Math.min(255, g + 28), Math.min(255, b + 28)])
    const darker = pack([r * 0.72, g * 0.72, b * 0.72])
    const radius = Math.max(2, Math.round(size * 0.16))
    const outer = { x0: 0, y0: 0, x1: size, y1: size }
    const inner = { x0: 1, y0: 1, x1: size - 1, y1: size - 1 }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!inRoundRect(x, y, outer, radius)) continue
        let color = inRoundRect(x, y, inner, radius - 1) ? PK[bg] : PK.ink
        if (color !== PK.ink && y <= 2) color = lighter
        if (color !== PK.ink && y >= size - 3) color = darker
        pixels[y * size + x] = color
      }
    }

    const pad = Math.round(size * 0.2)
    const logoSize = size - 2 * pad
    const mask = canvas.ownerDocument.createElement('canvas')
    mask.width = logoSize
    mask.height = logoSize
    const maskCtx = mask.getContext('2d')
    if (maskCtx) {
      maskCtx.scale(logoSize / 24, logoSize / 24)
      maskCtx.fillStyle = '#fff'
      for (const path of AI_MARK_PATHS[mark]) maskCtx.fill(new Path2D(path))

      const alpha = maskCtx.getImageData(0, 0, logoSize, logoSize).data
      for (let y = 0; y < logoSize; y++) {
        for (let x = 0; x < logoSize; x++) {
          if (alpha[(y * logoSize + x) * 4 + 3] > 110) {
            pixels[(y + pad) * size + x + pad] = PK[fg]
          }
        }
      }
    }
    ctx.putImageData(image, 0, 0)
  }, [mark, size])

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className={className}
      style={{ width: size * scale, height: size * scale, imageRendering: 'pixelated' }}
      aria-hidden="true"
    />
  )
}
