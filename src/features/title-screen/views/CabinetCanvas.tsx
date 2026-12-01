import { useEffect, useRef } from 'react';
import type { CabinetGeometry } from '../models/cabinet-geometry';
import { buildCabinetLayer } from '../models/cabinet-layer';
import { buildPathMask } from '../models/screen-paths';
import { composeTitleFrame } from '../models/title-frame';

type CabinetCanvasProps = {
  geometry: CabinetGeometry;
  knobHits: readonly [number, number];
};

export function CabinetCanvas({ geometry, knobHits }: CabinetCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const knobHitsRef = useRef(knobHits);
  const { W, H, P } = geometry;

  useEffect(() => {
    knobHitsRef.current = knobHits;
  }, [knobHits]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context || geometry.W === 0 || geometry.H === 0) return;

    const layer = buildCabinetLayer(geometry);
    const path = buildPathMask(geometry, layer.region);
    const image = context.createImageData(geometry.W, geometry.H);
    const pixels = new Uint32Array(image.data.buffer);
    const motionPreference = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );
    let reduced = motionPreference.matches;
    let inView = false;
    let request: number | null = null;
    let lastTime = -Infinity;
    let lastReduced: boolean | undefined;

    const render = (t: number) => {
      composeTitleFrame(
        pixels,
        layer,
        path,
        geometry,
        t,
        reduced,
        knobHitsRef.current,
      );
      context.putImageData(image, 0, 0);
      lastTime = t;
      lastReduced = reduced;
    };

    function stop() {
      if (request !== null) window.cancelAnimationFrame(request);
      request = null;
    }

    function tick() {
      request = null;
      if (!inView || document.hidden || reduced) return;
      const t = performance.now();
      if (t - lastTime >= 60) render(t);
      request = window.requestAnimationFrame(tick);
    }

    function updatePlayback() {
      if (!inView || document.hidden || reduced) stop();
      if (!inView || document.hidden) return;
      if (reduced) {
        if (lastReduced !== true) render(performance.now());
      } else if (request === null) {
        request = window.requestAnimationFrame(tick);
      }
    }

    function onMotionChange(event: MediaQueryListEvent) {
      reduced = event.matches;
      updatePlayback();
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updatePlayback();
    });
    observer.observe(canvas);
    document.addEventListener('visibilitychange', updatePlayback);
    motionPreference.addEventListener('change', onMotionChange);

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', updatePlayback);
      motionPreference.removeEventListener('change', onMotionChange);
    };
  }, [geometry]);

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: W * P,
        height: H * P,
        imageRendering: 'pixelated',
        pointerEvents: 'none',
      }}
    />
  );
}
