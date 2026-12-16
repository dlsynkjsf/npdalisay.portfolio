import { clamp } from '@/src/shared/models/pixel';
import { hash } from '@/src/shared/models/hash';

/** World chunk width in art px: terrain steps, props and decoration hazards snap to it. */
export const CHUNK = 40;

/** Terrain height in art px (-2..2), stepping with 8 px ramps at chunk ends. */
export function heightAt(wx: number): number {
  const c = Math.floor(wx / CHUNK);
  const f = wx / CHUNK - c;
  const h0 = Math.round(hash(c * 7 + 1) * 4) - 2;
  const h1 = Math.round(hash((c + 1) * 7 + 1) * 4) - 2;
  return Math.round(h0 + (h1 - h0) * clamp((f - 0.8) / 0.2, 0, 1));
}
