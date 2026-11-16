import { useEffect, useRef } from 'react';

/** A slice of the shared survey map, drawn beneath a paper sheet's content. */
export function TopoLayer() {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    // The map is decorative, so its engine loads after first paint in its own chunk.
    let active = true;
    let unregister: (() => void) | undefined;
    void import('@/src/components/background/topo-field').then(({ registerTopoLayer }) => {
      if (active) unregister = registerTopoLayer(host, canvas);
    });

    return () => {
      active = false;
      unregister?.();
    };
  }, []);

  return (
    <div ref={hostRef} className="topo-layer" aria-hidden="true">
      <canvas ref={canvasRef} width={0} height={0} />
    </div>
  );
}
