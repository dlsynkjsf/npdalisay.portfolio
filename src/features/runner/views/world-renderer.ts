import type { WorldFrame } from '../viewModels/world-session';
import type { ZoneId } from '@/lib/portfolio-data';
import {
  NIKO_H,
  NIKO_PAL,
  NIKO_W,
  nikoRows,
} from '@/src/shared/models/niko-sprite';
import {
  PK,
  blendPacked,
  clamp,
  dith,
  mix,
  paintSprite,
} from '@/src/shared/models/pixel';
import { hash } from '@/src/shared/models/hash';
import {
  CHEVRON,
  HAZARDS,
  HAZARD_KINDS,
  playerX,
  blinkPals,
  decorLift,
  hazardsIn,
  type PlacedHazard,
} from '../models/hazards';
import { drawLandmarks } from '../models/landmarks';
import { CHUNK, heightAt } from '../models/world';
import { PROP_SPRITES, ZONES, drawFar, groundColor } from '../models/zone-art';

const SKY: Record<ZoneId, [number, number]> = {
  street: [PK.bg, PK.paper],
  shop: [PK.oxd, PK.ox],
  server: [PK.bgdeep, PK.bgd],
  campus: [PK.bg, PK.raised],
  map: [PK.oxs, PK.paper],
  save: [PK.ink, PK.bgdeep],
};
const ZONE_LIST = Object.keys(SKY) as ZoneId[];
const JUMP_ARROW = [...CHEVRON.rows].reverse();
const DAY: ZoneId[] = ['street', 'campus', 'map'];

export function createRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  let W = 0,
    H = 0,
    P = 3,
    groundTop = 0;
  let img: ImageData;
  let buf: Uint32Array;
  let tops: Int16Array;
  const sky = {} as Record<ZoneId, Uint32Array>;
  const layer = {} as Record<ZoneId, Uint32Array>;

  function resize(vw: number, vh: number) {
    P = vw >= 1000 ? 3 : 2;
    W = Math.ceil(vw / P);
    H = Math.ceil(vh / P);
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = W * P + 'px';
    canvas.style.height = H * P + 'px';
    groundTop = H - Math.round((vh / P) * 0.2);
    img = ctx.createImageData(W, H);
    buf = new Uint32Array(img.data.buffer);
    tops = new Int16Array(W);
    for (const z of ZONE_LIST) {
      const s = new Uint32Array(W * H);
      const [a, b] = SKY[z];
      for (let y = 0; y < H; y++) {
        const lv = Math.round(clamp(y / groundTop, 0, 1) * 4) / 4;
        for (let x = 0; x < W; x++) s[y * W + x] = mix(x, y, a, b, lv);
      }
      sky[z] = s;
      layer[z] = new Uint32Array(W * H);
    }
  }

  const put = (b: Uint32Array, x: number, y: number, c: number) => {
    if (x >= 0 && x < W && y >= 0 && y < H) b[y * W + x] = c;
  };

  function clouds(b: Uint32Array, wx0: number) {
    const fw = wx0 * 0.2;
    for (let c = Math.floor(fw / 74) - 1; c * 74 < fw + W + 74; c++) {
      if (hash(c * 97) < 0.3) continue;
      const x0 = Math.round(c * 74 - fw + hash(c * 7) * 20);
      const y0 = 8 + Math.round(hash(c * 11) * groundTop * 0.3);
      const w = 24 + Math.round(hash(c * 13) * 18);
      const prof = [0.42, 0.7, 0.92, 1, 1, 0.9];
      prof.forEach((f, r) => {
        const rw = Math.round(w * f);
        for (let x = 0; x < rw; x++)
          put(
            b,
            x0 + Math.round((w - rw) / 2) + x,
            y0 + r,
            r >= 4 ? PK.pdeep : PK.raised,
          );
      });
    }
  }

  function moon(b: Uint32Array) {
    const cx = Math.round(W * 0.84),
      cy = Math.round(groundTop * 0.2),
      r = 9;
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y > r * r) continue;
        const shade = (x + 4) ** 2 + (y - 2) ** 2 < 7 * 7;
        put(
          b,
          cx + x,
          cy + y,
          shade ? mix(x, y, PK.bgdeep, PK.bg, 0.45) : PK.raised,
        );
      }
  }

  function mid(b: Uint32Array, z: ZoneId, wx0: number) {
    const mw = wx0 * 0.75,
      size = 60;
    const props = ZONES[z].props;
    for (let c = Math.floor(mw / size) - 1; c * size < mw + W + size; c++) {
      if (hash(c * 91 + 5) < 0.3) continue;
      const sp = PROP_SPRITES[props[Math.floor(hash(c * 93) * props.length)]];
      const x0 = Math.round(c * size - mw + hash(c * 95) * 20);
      const y0 = groundTop - 1 - sp.rows.length * 2;
      sp.rows.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          const g = row[rx];
          const col = g === '.' ? undefined : sp.pal[g];
          if (!col) continue;
          for (let dy = 0; dy < 2; dy++)
            for (let dx = 0; dx < 2; dx++) {
              const px = x0 + rx * 2 + dx,
                py = y0 + ry * 2 + dy;
              if (px < 0 || px >= W || py < 0 || py >= H) continue;
              const base =
                (255 << 24) | (col[2] << 16) | (col[1] << 8) | col[0];
              b[py * W + px] = mix(px, py, base, sky[z][py * W + px], 0.5);
            }
        }
      });
    }
  }

  // Game mode mutes the scene toward a dark slate so dithered backgrounds stop shimmering and the
  // full-colour obstacles and Niko read at a glance. Colours repeat, so results are cached.
  const CALM_TONE = blendPacked(PK.bgdeep, PK.ink, 0.5);
  const CALM_K = 0.6;
  const calmCache = new Map<number, number>();
  function calm(b: Uint32Array) {
    let last = -1;
    let out = 0;
    for (let i = 0; i < b.length; i++) {
      const c = b[i];
      if (c !== last) {
        last = c;
        const hit = calmCache.get(c);
        out = hit ?? blendPacked(c, CALM_TONE, CALM_K);
        if (hit === undefined) calmCache.set(c, out);
      }
      b[i] = out;
    }
  }

  function draw(f: WorldFrame, time: number) {
    const t = f.reduced ? 0 : time;
    const wx0 = Math.floor(f.world);
    const baseY = groundTop;
    const used = new Set<ZoneId>([f.from, f.to]);
    for (const z of used) {
      const b = layer[z];
      b.fill(0);
      if (DAY.includes(z)) clouds(b, wx0);
      if (z === 'save') moon(b);
      drawLandmarks(b, W, H, z, wx0, baseY - 1, t);
      drawFar(b, W, baseY - 2, ZONES[z].far, wx0, t);
      mid(b, z, wx0);
    }
    const lvx = (x: number) => clamp(f.blend * 1.6 - (x / W) * 0.6, 0, 1);
    const pick = (x: number, y: number): ZoneId => {
      const l = lvx(x);
      return l >= 1 ? f.to : l <= 0 ? f.from : dith(x, y, l) ? f.to : f.from;
    };
    for (let x = 0; x < W; x++) tops[x] = baseY - heightAt(wx0 + x);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const z = pick(x, y),
          i = y * W + x;
        if (y >= tops[x])
          buf[i] = groundColor(ZONES[z].ground, wx0 + x, y, y - tops[x]);
        else buf[i] = layer[z][i] || sky[z][i];
      }
    }
    const colZone = (sx: number): ZoneId =>
      lvx(clamp(sx, 0, W - 1)) >= 0.5 ? f.to : f.from;
    const kindAt = (x: number) => HAZARD_KINDS[colZone(x - wx0)];
    const hazards = f.game
      ? f.game.hazards
      : hazardsIn(wx0 - 20, wx0 + W + 20, kindAt);
    const nikoX = playerX(W);
    // props: scenery only; the game drops them so nothing but hazards stands on the track
    for (
      let c = f.game ? Infinity : Math.floor(wx0 / CHUNK) - 1;
      c * CHUNK < wx0 + W + CHUNK;
      c++
    ) {
      if (hash(c * 31 + 9) >= 0.6) continue;
      const x = c * CHUNK + 4 + Math.round(hash(c * 37) * 18);
      if (hazards.some((o) => x + 10 > o.x - 8 && x < o.x + o.w + 8)) continue;
      const props = ZONES[colZone(x - wx0)].props;
      const sp = PROP_SPRITES[props[Math.floor(hash(c * 41) * props.length)]];
      let pal = sp.pal;
      if (sp.blink && !f.reduced)
        pal = {
          ...sp.pal,
          [sp.blink.glyph]:
            Math.floor(t / 420 + c) % 2 ? sp.blink.a : sp.blink.b,
        };
      paintSprite(
        buf,
        W,
        sp.rows,
        x - wx0,
        baseY - heightAt(x + 2) - sp.rows.length,
        pal,
      );
    }
    if (f.game) calm(buf);
    // hazards
    let next: PlacedHazard | null = null;
    for (const o of hazards) {
      const h = HAZARDS[o.kind];
      const bp = blinkPals(h);
      const pal = bp
        ? bp[!f.reduced && Math.floor(t / 260) % 2 ? 1 : 0]
        : h.pal;
      paintSprite(buf, W, h.rows, o.x - wx0, baseY - o.bottom - o.h, pal);
      if (o.x - wx0 > nikoX + NIKO_W && (!next || o.x < next.x)) next = o;
    }
    if (
      next &&
      next.x - wx0 < W - 8 &&
      (f.game || f.reduced || Math.floor(t / 220) % 2 === 0)
    ) {
      const cx =
        next.x - wx0 + Math.floor((next.w - CHEVRON.rows[0].length) / 2);
      const bob = f.reduced ? 0 : Math.floor(t / 220) % 4 === 0 ? 1 : 0;
      paintSprite(
        buf,
        W,
        f.game && next.kind !== 'drone' ? JUMP_ARROW : CHEVRON.rows,
        cx,
        baseY - next.bottom - next.h - 9 - bob,
        CHEVRON.pal,
      );
    }
    // niko
    const lift = f.game
      ? f.game.lift
      : f.reduced
        ? 0
        : decorLift(hazards, wx0 + nikoX);
    const pose = f.game?.ducking
      ? 'duck'
      : lift > 1
        ? 'jump'
        : !f.moving
          ? 'idle'
          : Math.floor(f.world / 5) % 2
            ? 'runA'
            : 'runB';
    const feet = baseY - heightAt(wx0 + nikoX + 9);
    paintSprite(
      buf,
      W,
      nikoRows(pose, !f.reduced && t % 3200 < 140),
      nikoX,
      feet - NIKO_H - Math.round(lift) - (pose === 'runB' ? 1 : 0),
      NIKO_PAL,
    );
    ctx.putImageData(img, 0, 0);
  }

  return {
    resize,
    draw,
    get pixelScale() {
      return P;
    },
    get width() {
      return W;
    },
  };
}
