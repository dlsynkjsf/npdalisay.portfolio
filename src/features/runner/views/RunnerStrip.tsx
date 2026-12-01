import { useEffect, useRef } from 'react';
import { composeRunnerFrame } from '../models/runner-frame';
import { STRIP_H } from '../models/world';
import { useRunnerViewModel } from '../viewModels/useRunnerViewModel';

export function RunnerStrip({ activeSections }: { activeSections: readonly string[] }) {
  const vm = useRunnerViewModel({ activeSections });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { RP, W } = vm.geometry;
  const { visible, reduced, zone, engine } = vm;

  useEffect(() => {
    if (!visible) return;
    document.documentElement.style.setProperty('--runner-h', `${STRIP_H * RP}px`);
    return () => {
      document.documentElement.style.removeProperty('--runner-h');
    };
  }, [visible, RP]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context || !visible) return;

    const image = context.createImageData(W, STRIP_H);
    const pixels = new Uint32Array(image.data.buffer);
    let request: number | null = null;
    let lastFrame = performance.now();
    let lastDraw = -Infinity;

    const draw = (t: number) => {
      composeRunnerFrame(pixels, W, {
        world: engine.world,
        marks: engine.marks,
        moving: engine.isMoving(performance.now()),
        t,
        reduced,
        followers: engine.followers,
      });
      context.putImageData(image, 0, 0);
      lastDraw = t;
    };

    if (reduced) {
      draw(0);
      return;
    }

    const tick = () => {
      request = null;
      if (document.hidden) return;
      const t = performance.now();
      engine.advance(t - lastFrame, t);
      lastFrame = t;
      // Idle frames only need to keep LEDs, flames, and sparkles alive.
      if (engine.isMoving(t) || t - lastDraw >= 90) draw(t);
      request = window.requestAnimationFrame(tick);
    };
    const onVisibility = () => {
      if (document.hidden || request !== null) return;
      lastFrame = performance.now();
      request = window.requestAnimationFrame(tick);
    };

    request = window.requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      if (request !== null) window.cancelAnimationFrame(request);
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // `zone` is a dependency so the static reduced-motion frame redraws when the section changes.
  }, [visible, reduced, W, zone, engine]);

  return (
    <div
      className="runner-strip"
      data-shown={visible}
      aria-hidden="true"
      style={{ height: STRIP_H * RP }}
    >
      <canvas
        ref={canvasRef}
        className="runner-canvas"
        width={W}
        height={STRIP_H}
        style={{ width: W * RP, height: STRIP_H * RP }}
      />
    </div>
  );
}
