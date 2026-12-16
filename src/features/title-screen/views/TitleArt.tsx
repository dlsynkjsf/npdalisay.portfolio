import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { styleTitleMask, titleFontSize } from '../models/pixel-title';

const lines = ['NIKOLAS', 'JOSEF', 'DALISAY'];
const measureFont = '10px "Jersey 10"';

type TitleArtProps = {
  screenWArt: number;
  screenHArt: number;
  portrait: boolean;
  scale: number;
};

export function TitleArt({
  screenWArt,
  screenHArt,
  portrait,
  scale,
}: TitleArtProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [font, setFont] = useState<'pending' | 'ready' | 'fallback'>('pending');

  useEffect(() => {
    let pending = true;
    const finish = (result: 'ready' | 'fallback') => {
      if (!pending) return;
      pending = false;
      window.clearTimeout(timeout);
      setFont(result);
    };
    const timeout = window.setTimeout(() => finish('fallback'), 3000);
    void document.fonts.load(measureFont).then(
      (faces) => finish(faces.length > 0 ? 'ready' : 'fallback'),
      () => finish('fallback'),
    );
    return () => {
      pending = false;
      window.clearTimeout(timeout);
    };
  }, []);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (font !== 'ready' || !canvas || !context) return;

    const glyphs = document.createElement('canvas');
    const glyphContext = glyphs.getContext('2d');
    if (!glyphContext) return;

    glyphContext.font = measureFont;
    const width10 = Math.max(
      ...lines.map((line) => glyphContext.measureText(line).width),
    );
    const size = titleFontSize(
      screenWArt,
      (screenHArt * 2) / lines.length,
      portrait,
      width10,
    );
    const titleFont = `${size}px "Jersey 10"`;
    glyphContext.font = titleFont;
    const metrics = lines.map((line) => glyphContext.measureText(line));
    const ascent = Math.ceil(
      Math.max(...metrics.map((metric) => metric.actualBoundingBoxAscent)),
    );
    const maxWidth = Math.ceil(
      Math.max(...metrics.map((metric) => metric.width)),
    );
    const gap = (size / 10) * 2;
    const pad = 3;
    const w = maxWidth + pad * 2 + 2;
    const h = ascent * lines.length + gap * (lines.length - 1) + pad * 2 + 2;
    const lineTops = lines.map((_, i) => pad + i * (ascent + gap));
    glyphs.width = w;
    glyphs.height = h;
    glyphContext.font = titleFont;
    glyphContext.fillStyle = '#fff';
    lines.forEach((line, i) =>
      glyphContext.fillText(
        line,
        Math.round(pad + (maxWidth - metrics[i].width) / 2),
        lineTops[i] + ascent,
      ),
    );

    const rgba = glyphContext.getImageData(0, 0, w, h).data;
    const mask = new Uint8Array(w * h);
    for (let i = 0; i < mask.length; i++)
      mask[i] = rgba[i * 4 + 3] > 120 ? 1 : 0;

    const image = context.createImageData(w, h);
    new Uint32Array(image.data.buffer).set(
      styleTitleMask(mask, w, h, lineTops, ascent),
    );
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = `${w * scale}px`;
    canvas.style.height = `${h * scale}px`;
    context.putImageData(image, 0, 0);
  }, [font, screenWArt, screenHArt, portrait, scale]);

  if (font === 'fallback') {
    return (
      <span className="title-fallback" aria-hidden="true">
        {lines.map((line, i) => (
          <span key={line}>
            {i > 0 && <br />}
            {line}
          </span>
        ))}
      </span>
    );
  }

  return (
    <canvas
      className="title-art"
      ref={canvasRef}
      hidden={font !== 'ready'}
      aria-hidden="true"
    />
  );
}
