/*
 * Live topographic field.
 *
 * Every paper sheet samples one shared height field in page coordinates, so the
 * contour lines continue from sheet to sheet like pieces cut from a single
 * survey map. Each sheet owns a canvas that only covers the visible slice of
 * that sheet (plus an overdraw margin), so cost scales with the viewport rather
 * than with page length.
 */

const GRAD3 = new Float32Array([
  1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 0, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, -1, 0, 1, 1, 0, -1,
  1, 0, 1, -1, 0, -1, -1,
]);

const F3 = 1 / 3;
const G3 = 1 / 6;

function createNoise3D(seed: number) {
  const source = new Uint8Array(256);
  for (let i = 0; i < 256; i++) source[i] = i;

  let state = seed >>> 0;
  for (let i = 255; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const swap = source[i];
    source[i] = source[j];
    source[j] = swap;
  }

  const perm = new Uint8Array(512);
  const permMod12 = new Uint8Array(512);
  for (let i = 0; i < 512; i++) {
    perm[i] = source[i & 255];
    permMod12[i] = perm[i] % 12;
  }

  return (x: number, y: number, z: number) => {
    const skew = (x + y + z) * F3;
    const i = Math.floor(x + skew);
    const j = Math.floor(y + skew);
    const k = Math.floor(z + skew);
    const unskew = (i + j + k) * G3;
    const x0 = x - (i - unskew);
    const y0 = y - (j - unskew);
    const z0 = z - (k - unskew);

    let i1: number, j1: number, k1: number, i2: number, j2: number, k2: number;
    if (x0 >= y0) {
      if (y0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
      else if (x0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1; }
      else { i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1; }
    } else if (y0 < z0) { i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1; }
    else if (x0 < z0) { i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1; }
    else { i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }

    const x1 = x0 - i1 + G3, y1 = y0 - j1 + G3, z1 = z0 - k1 + G3;
    const x2 = x0 - i2 + 2 * G3, y2 = y0 - j2 + 2 * G3, z2 = z0 - k2 + 2 * G3;
    const x3 = x0 - 1 + 3 * G3, y3 = y0 - 1 + 3 * G3, z3 = z0 - 1 + 3 * G3;
    const ii = i & 255, jj = j & 255, kk = k & 255;

    let total = 0;
    let t = 0.6 - x0 * x0 - y0 * y0 - z0 * z0;
    if (t > 0) {
      const g = permMod12[ii + perm[jj + perm[kk]]] * 3;
      t *= t;
      total += t * t * (GRAD3[g] * x0 + GRAD3[g + 1] * y0 + GRAD3[g + 2] * z0);
    }
    t = 0.6 - x1 * x1 - y1 * y1 - z1 * z1;
    if (t > 0) {
      const g = permMod12[ii + i1 + perm[jj + j1 + perm[kk + k1]]] * 3;
      t *= t;
      total += t * t * (GRAD3[g] * x1 + GRAD3[g + 1] * y1 + GRAD3[g + 2] * z1);
    }
    t = 0.6 - x2 * x2 - y2 * y2 - z2 * z2;
    if (t > 0) {
      const g = permMod12[ii + i2 + perm[jj + j2 + perm[kk + k2]]] * 3;
      t *= t;
      total += t * t * (GRAD3[g] * x2 + GRAD3[g + 1] * y2 + GRAD3[g + 2] * z2);
    }
    t = 0.6 - x3 * x3 - y3 * y3 - z3 * z3;
    if (t > 0) {
      const g = permMod12[ii + 1 + perm[jj + 1 + perm[kk + 1]]] * 3;
      t *= t;
      total += t * t * (GRAD3[g] * x3 + GRAD3[g + 1] * y3 + GRAD3[g + 2] * z3);
    }

    return 32 * total;
  };
}

/* Field and drawing constants (CSS pixels unless noted). */
const FEATURE_SCALE = 1 / 640;
const CONTOUR_STEP = 0.15;
const INDEX_EVERY = 5;
const OVERDRAW = 160;
const HEIGHT_BUCKET = 128;
const RISE_SECONDS = 1.8;
const HILL_HEIGHT = 0.74;
const HILL_SIGMA = 105;
const LENS_RADIUS = 300;

const INK = '23, 24, 23';
const OXIDE = '139, 52, 47';
const MINOR_ALPHA = 0.085;
const INDEX_ALPHA = 0.18;

type TopoLayer = {
  host: HTMLElement;
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D | null;
  visible: boolean;
  lastKey: string;
};

class TopoRenderer {
  private layers = new Set<TopoLayer>();
  private noise = createNoise3D(1729);
  private values = new Float32Array(0);
  private observer: IntersectionObserver;
  private frame = 0;
  private lastFrame = 0;
  private time = 0;
  private rise = 0;
  private reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  private fineQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  private pointer = { clientX: 0, clientY: 0, x: 0, y: 0, strength: 0, target: 0, seeded: false };

  constructor() {
    this.rise = this.reduceQuery.matches ? 1 : 0;
    this.observer = new IntersectionObserver(this.handleIntersect, {
      rootMargin: `${OVERDRAW}px 0px ${OVERDRAW}px 0px`,
    });
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    document.addEventListener('pointerout', this.handlePointerOut);
    document.addEventListener('visibilitychange', this.handleVisibility);
    this.reduceQuery.addEventListener('change', this.handlePreferenceChange);
  }

  get size() {
    return this.layers.size;
  }

  add(host: HTMLElement, canvas: HTMLCanvasElement) {
    const layer: TopoLayer = {
      host,
      canvas,
      context: canvas.getContext('2d', { alpha: true }),
      visible: false,
      lastKey: '',
    };
    this.layers.add(layer);
    this.observer.observe(host);
    return () => {
      this.observer.unobserve(host);
      this.layers.delete(layer);
      this.release(layer);
    };
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.observer.disconnect();
    window.removeEventListener('pointermove', this.handlePointerMove);
    document.removeEventListener('pointerout', this.handlePointerOut);
    document.removeEventListener('visibilitychange', this.handleVisibility);
    this.reduceQuery.removeEventListener('change', this.handlePreferenceChange);
  }

  private get reduced() {
    return this.reduceQuery.matches;
  }

  private handleIntersect = (entries: IntersectionObserverEntry[]) => {
    for (const entry of entries) {
      for (const layer of this.layers) {
        if (layer.host !== entry.target) continue;
        layer.visible = entry.isIntersecting;
        if (!layer.visible) this.release(layer);
      }
    }
    this.ensureLoop();
  };

  private handlePointerMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || !this.fineQuery.matches) return;
    this.pointer.clientX = event.clientX;
    this.pointer.clientY = event.clientY;
    this.pointer.target = 1;
    if (!this.pointer.seeded) {
      this.pointer.x = event.clientX + window.scrollX;
      this.pointer.y = event.clientY + window.scrollY;
      this.pointer.seeded = true;
    }
  };

  private handlePointerOut = (event: PointerEvent) => {
    if (!event.relatedTarget) this.pointer.target = 0;
  };

  private handleVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    } else {
      this.lastFrame = 0;
      this.ensureLoop();
    }
  };

  private handlePreferenceChange = () => {
    if (this.reduced) {
      this.rise = 1;
      this.pointer.strength = 0;
    }
    for (const layer of this.layers) layer.lastKey = '';
  };

  private ensureLoop() {
    if (this.frame || document.hidden) return;
    if (![...this.layers].some((layer) => layer.visible)) return;
    this.frame = requestAnimationFrame(this.tick);
  }

  private release(layer: TopoLayer) {
    layer.lastKey = '';
    if (layer.canvas.width || layer.canvas.height) {
      layer.canvas.width = 0;
      layer.canvas.height = 0;
    }
  }

  private tick = (now: number) => {
    this.frame = 0;
    const visible = [...this.layers].filter((layer) => layer.visible);
    if (!visible.length || document.hidden) return;
    this.frame = requestAnimationFrame(this.tick);

    const interval = this.fineQuery.matches ? 1000 / 30 : 1000 / 24;
    if (this.lastFrame && now - this.lastFrame < interval - 1) return;
    const dt = this.lastFrame ? Math.min((now - this.lastFrame) / 1000, 0.1) : 0;
    this.lastFrame = now;

    const animate = !this.reduced;
    if (animate) {
      this.time += dt;
      this.rise = Math.min(1, this.rise + dt / RISE_SECONDS);
      const pointer = this.pointer;
      const targetX = pointer.clientX + window.scrollX;
      const targetY = pointer.clientY + window.scrollY;
      const follow = 1 - Math.exp(-dt * 9);
      pointer.x += (targetX - pointer.x) * follow;
      pointer.y += (targetY - pointer.y) * follow;
      pointer.strength += (pointer.target - pointer.strength) * (1 - Math.exp(-dt * 4));
    }

    for (const layer of visible) this.draw(layer, animate);
  };

  private draw(layer: TopoLayer, animate: boolean) {
    const { canvas, context, host } = layer;
    if (!context) return;

    const rect = host.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;

    const viewportHeight = window.innerHeight;
    const coarse = !this.fineQuery.matches;
    const cell = coarse ? 20 : 16;
    const cssWidth = Math.ceil(rect.width);
    const bucketed = Math.ceil((viewportHeight + OVERDRAW * 2) / HEIGHT_BUCKET) * HEIGHT_BUCKET;
    const cssHeight = Math.ceil(Math.min(rect.height, bucketed));
    const maxOffset = Math.max(0, rect.height - cssHeight);
    const offset = Math.floor(Math.min(Math.max(-rect.top - OVERDRAW, 0), maxOffset));

    const pageLeft = rect.left + window.scrollX;
    const pageTop = rect.top + window.scrollY + offset;

    const key = `${Math.round(pageLeft)}|${Math.round(pageTop)}|${cssWidth}|${cssHeight}`;
    if (!animate && key === layer.lastKey) return;
    layer.lastKey = key;

    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const pixelWidth = Math.round(cssWidth * ratio);
    const pixelHeight = Math.round(cssHeight * ratio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;
    }
    canvas.style.transform = `translate3d(0, ${offset}px, 0)`;

    /* Sample on a grid locked to page space so lines never swim during scroll. */
    const gridLeft = Math.floor(pageLeft / cell) * cell;
    const gridTop = Math.floor(pageTop / cell) * cell;
    const cols = Math.ceil((pageLeft + cssWidth - gridLeft) / cell);
    const rows = Math.ceil((pageTop + cssHeight - gridTop) / cell);
    const stride = cols + 1;
    const count = stride * (rows + 1);
    if (this.values.length < count) this.values = new Float32Array(count);
    const values = this.values;

    const noise = this.noise;
    const rise = this.rise;
    const amplitude = 1 - (1 - rise) ** 3;
    const z = this.time * 0.05;
    const drift = this.time * 5;
    const pointer = this.pointer;
    const hillStrength = animate ? pointer.strength * HILL_HEIGHT : 0;
    const hillCut = (HILL_SIGMA * 3.2) ** 2;
    const hillFalloff = 1 / (2 * HILL_SIGMA * HILL_SIGMA);

    for (let row = 0; row <= rows; row++) {
      const py = gridTop + row * cell;
      const sy = py * FEATURE_SCALE;
      const dy = py - pointer.y;
      for (let col = 0; col <= cols; col++) {
        const px = gridLeft + col * cell;
        const sx = (px + drift) * FEATURE_SCALE;
        let value =
          noise(sx, sy, z) * 0.74 + noise(px * FEATURE_SCALE * 2.3, sy * 2.3, z * 1.4 + 31.7) * 0.26;
        value *= amplitude;
        if (hillStrength > 0.002) {
          const dx = px - pointer.x;
          const distance = dx * dx + dy * dy;
          if (distance < hillCut) value += hillStrength * Math.exp(-distance * hillFalloff);
        }
        values[row * stride + col] = value;
      }
    }

    const minor = new Path2D();
    const index = new Path2D();
    const base = CONTOUR_STEP / 2;
    const offsetX = gridLeft - pageLeft;
    const offsetY = gridTop - pageTop;

    for (let row = 0; row < rows; row++) {
      const y0 = offsetY + row * cell;
      for (let col = 0; col < cols; col++) {
        const at = row * stride + col;
        const a = values[at];
        const b = values[at + 1];
        const c = values[at + stride + 1];
        const d = values[at + stride];
        const low = Math.min(a, b, c, d);
        const high = Math.max(a, b, c, d);
        const first = Math.ceil((low - base) / CONTOUR_STEP);
        const last = Math.floor((high - base) / CONTOUR_STEP);
        if (first > last) continue;

        const x0 = offsetX + col * cell;
        for (let level = first; level <= last; level++) {
          const threshold = base + level * CONTOUR_STEP;
          const shape =
            (a > threshold ? 8 : 0) |
            (b > threshold ? 4 : 0) |
            (c > threshold ? 2 : 0) |
            (d > threshold ? 1 : 0);
          if (shape === 0 || shape === 15) continue;

          const path = ((level % INDEX_EVERY) + INDEX_EVERY) % INDEX_EVERY === 0 ? index : minor;
          const topX = x0 + (cell * (threshold - a)) / (b - a);
          const rightY = y0 + (cell * (threshold - b)) / (c - b);
          const bottomX = x0 + (cell * (threshold - d)) / (c - d);
          const leftY = y0 + (cell * (threshold - a)) / (d - a);
          const right = x0 + cell;
          const bottom = y0 + cell;

          switch (shape) {
            case 1: case 14: path.moveTo(x0, leftY); path.lineTo(bottomX, bottom); break;
            case 2: case 13: path.moveTo(bottomX, bottom); path.lineTo(right, rightY); break;
            case 3: case 12: path.moveTo(x0, leftY); path.lineTo(right, rightY); break;
            case 4: case 11: path.moveTo(topX, y0); path.lineTo(right, rightY); break;
            case 6: case 9: path.moveTo(topX, y0); path.lineTo(bottomX, bottom); break;
            case 7: case 8: path.moveTo(x0, leftY); path.lineTo(topX, y0); break;
            case 5:
              path.moveTo(topX, y0); path.lineTo(right, rightY);
              path.moveTo(x0, leftY); path.lineTo(bottomX, bottom);
              break;
            case 10:
              path.moveTo(x0, leftY); path.lineTo(topX, y0);
              path.moveTo(bottomX, bottom); path.lineTo(right, rightY);
              break;
          }
        }
      }
    }

    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, cssWidth, cssHeight);
    context.lineJoin = 'round';

    /* Near the cursor the survey lines pick up oxide ink, like a marked position. */
    const lens = pointer.strength;
    const lensX = pointer.x - pageLeft;
    const lensY = pointer.y - pageTop;
    const lensNear =
      animate &&
      lens > 0.02 &&
      lensX > -LENS_RADIUS && lensX < cssWidth + LENS_RADIUS &&
      lensY > -LENS_RADIUS && lensY < cssHeight + LENS_RADIUS;

    const strokeFor = (rgb: string, alpha: number, lensAlpha: number) => {
      if (!lensNear) return `rgba(${rgb}, ${alpha})`;
      const gradient = context.createRadialGradient(lensX, lensY, 0, lensX, lensY, LENS_RADIUS);
      gradient.addColorStop(0, `rgba(${OXIDE}, ${alpha + (lensAlpha - alpha) * lens})`);
      gradient.addColorStop(0.5, `rgba(${OXIDE}, ${alpha + (lensAlpha - alpha) * lens * 0.35})`);
      gradient.addColorStop(1, `rgba(${rgb}, ${alpha})`);
      return gradient;
    };

    context.lineWidth = 1;
    context.strokeStyle = strokeFor(INK, MINOR_ALPHA, 0.3);
    context.stroke(minor);
    context.lineWidth = 1.25;
    context.strokeStyle = strokeFor(OXIDE, INDEX_ALPHA, 0.46);
    context.stroke(index);
  }
}

let renderer: TopoRenderer | null = null;

export function registerTopoLayer(host: HTMLElement, canvas: HTMLCanvasElement) {
  renderer ??= new TopoRenderer();
  const remove = renderer.add(host, canvas);

  return () => {
    remove();
    if (renderer && renderer.size === 0) {
      renderer.destroy();
      renderer = null;
    }
  };
}
