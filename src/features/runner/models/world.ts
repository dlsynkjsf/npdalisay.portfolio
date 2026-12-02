import type { ZoneId } from '@/lib/portfolio-data'
import { sectionZones } from '@/lib/portfolio-data'
import { NIKO_H, NIKO_W } from '@/src/shared/models/niko-sprite'
import { clamp, dith } from '@/src/shared/models/pixel'
import { hash } from './hash'
import { OBSTACLE_SPRITES, ZONES } from './zone-art'

export { hash }

export const CHUNK = 40
export const BLEND = 36
export const STRIP_H = NIKO_H + 24
/** Art px per ms while Niko auto-runs into a new zone. */
export const AUTO_RUN_SPEED = 0.12
export const SAVE_CRYSTAL_OFFSET = 60
/** Ground row of the strip, in art px from the top. */
export const BASE_Y = STRIP_H - 8
/** Auto-jump arc length in world px. */
export const JUMP_SPAN = 40
/** Niko's foot box inside his sprite (x offset, width). */
const FOOT_X = 1
const FOOT_W = 16

export type ZoneMark = { at: number; zone: ZoneId }
export type ChunkObstacle = { x: number; kind: string; w: number; h: number }

export type RunnerGeometry = { RP: number; W: number; nikoX: number }

/** Niko's screen x for a strip `W` art px wide, with room for four followers (8 px tiles, 6 px gaps). */
export function nikoXFor(W: number): number {
  return Math.max(Math.round(W * 0.18), 64)
}

export function runnerGeometry(viewportWidth: number): RunnerGeometry {
  const RP = viewportWidth >= 1000 ? 3 : 2
  const W = Math.ceil(viewportWidth / RP)
  return { RP, W, nikoX: nikoXFor(W) }
}

/** Terrain height in art px (-2..2), stepping with 8 px ramps at chunk ends. */
export function heightAt(wx: number): number {
  const c = Math.floor(wx / CHUNK)
  const f = wx / CHUNK - c
  const h0 = Math.round(hash(c * 7 + 1) * 4) - 2
  const h1 = Math.round(hash((c + 1) * 7 + 1) * 4) - 2
  return Math.round(h0 + (h1 - h0) * clamp((f - 0.8) / 0.2, 0, 1))
}

export type ZoneMix = { from: ZoneId; to: ZoneId; lv: number }

/** Writes the zone blend at `wx` into `out`, so per-column callers can reuse one object. */
export function zoneMixInto(out: ZoneMix, marks: readonly ZoneMark[], wx: number): ZoneMix {
  let k = 0
  for (let i = 0; i < marks.length; i++) if (marks[i].at - BLEND <= wx) k = i
  const to = marks[k].zone
  out.to = to
  out.from = k > 0 ? marks[k - 1].zone : to
  out.lv = k > 0 ? clamp((wx - (marks[k].at - BLEND)) / (2 * BLEND), 0, 1) : 1
  return out
}

export function zoneMix(marks: readonly ZoneMark[], wx: number): ZoneMix {
  return zoneMixInto({ from: 'street', to: 'street', lv: 1 }, marks, wx)
}

export function pickZone(m: ZoneMix, x: number, y: number): ZoneId {
  return m.lv >= 1 || m.from === m.to ? m.to : dith(x, y, m.lv) ? m.to : m.from
}

export function zoneAt(marks: readonly ZoneMark[], wx: number): ZoneId {
  const m = zoneMix(marks, wx)
  return m.lv >= 0.5 ? m.to : m.from
}

export function markForSectionChange(world: number, nikoX: number, zone: ZoneId): ZoneMark {
  return { at: Math.floor(world) + nikoX + 2 * BLEND, zone }
}

/** The world value to auto-run to after the latest zone mark. */
export function catchUpTarget(marks: readonly ZoneMark[], nikoX: number): number {
  const latest = marks[marks.length - 1]
  if (latest.zone === 'save') return latest.at + SAVE_CRYSTAL_OFFSET - nikoX - NIKO_W - 2
  return latest.at + BLEND - nikoX + 1
}

/** World x of the save crystal for each save mark. */
export function crystalX(mark: ZoneMark): number {
  return mark.at + SAVE_CRYSTAL_OFFSET
}

/** Drops marks that scrolled far off the left, keeping the zone they led into. */
export function collapseMarks(marks: readonly ZoneMark[], world: number): readonly ZoneMark[] {
  let keep = 0
  for (let i = 1; i < marks.length; i++) if (marks[i].at < world - 400) keep = i
  if (keep === 0) return marks
  return [{ at: -1e9, zone: marks[keep].zone }, ...marks.slice(keep + 1)]
}

/**
 * Current sections -> zone. The last active section that maps to a zone wins, so side-by-side
 * siblings (Experience and Projects) resolve to Projects. `education`/`experience` belong to
 * quests. Returns null when none map; the caller keeps the current zone.
 */
export function zoneForSections(active: readonly string[]): ZoneId | null {
  for (const id of [...active].reverse()) {
    const key = id === 'education' || id === 'experience' ? 'quests' : id
    if (Object.hasOwn(sectionZones, key)) return sectionZones[key as keyof typeof sectionZones]
  }
  return null
}

const rawObstacle = (c: number) => c * CHUNK > 80 && hash(c * 13 + 5) < 0.55

/** A chunk holds an obstacle only if it starts an even step into a run of candidates. */
function obstacleAllowed(c: number): boolean {
  if (!rawObstacle(c)) return false
  let start = c
  while (rawObstacle(start - 1)) start--
  return (c - start) % 2 === 0
}

export function chunkObstacle(marks: readonly ZoneMark[], c: number): ChunkObstacle | null {
  if (!obstacleAllowed(c)) return null
  const x = c * CHUNK + 6 + Math.round(hash(c * 17) * 18)
  const { obstacles } = ZONES[zoneAt(marks, x)]
  if (obstacles.length === 0) return null
  const kind = obstacles[Math.floor(hash(c * 19) * obstacles.length)]
  const { rows } = OBSTACLE_SPRITES[kind]
  return { x, kind, w: rows[0].length, h: rows.length }
}

export function chunkProp(marks: readonly ZoneMark[], c: number): { x: number; kind: string } | null {
  if (hash(c * 31 + 9) >= 0.6) return null
  const x = c * CHUNK + 4 + Math.round(hash(c * 37) * 18)
  const { props } = ZONES[zoneAt(marks, x)]
  return { x, kind: props[Math.floor(hash(c * 41) * props.length)] }
}

/** Lift in art px for a character whose sprite left edge is at `nikoX`, from a sine arc over each obstacle. */
export function autoJump(obstacles: readonly ChunkObstacle[], nikoX: number): number {
  let lift = 0
  for (const o of obstacles) lift = Math.max(lift, arcLift(o, nikoX))
  return lift
}

/** Sine-arc lift for one obstacle (0 when out of reach). */
function arcLift(o: ChunkObstacle, nikoX: number): number {
  const half = JUMP_SPAN / 2
  const dx = o.x + o.w / 2 - (nikoX + NIKO_W / 2)
  if (Math.abs(dx) >= half) return 0
  const peak = Math.min(11, o.h + 4)
  return Math.round(peak * Math.sin((Math.PI * (half - dx)) / JUMP_SPAN))
}

export function obstaclesNear(marks: readonly ZoneMark[], wx: number, reach: number): ChunkObstacle[] {
  const out: ChunkObstacle[] = []
  for (let c = Math.floor((wx - reach) / CHUNK) - 1; c * CHUNK < wx + reach; c++) {
    const o = chunkObstacle(marks, c)
    if (o) out.push(o)
  }
  return out
}

/**
 * Auto-jump lift for a sprite whose left edge sits at world x `nikoWorldX`. The sine arc is measured
 * from the obstacle's own ground, so a ramp under Niko never drags his feet into it.
 */
export function liftAt(marks: readonly ZoneMark[], nikoWorldX: number): number {
  const ground = heightAt(nikoWorldX + NIKO_W / 2)
  let lift = 0
  // Same chunk range as obstaclesNear(marks, nikoWorldX, 40), without building arrays.
  for (let c = Math.floor((nikoWorldX - 40) / CHUNK) - 1; c * CHUNK < nikoWorldX + 40; c++) {
    const o = chunkObstacle(marks, c)
    if (!o) continue
    const arc = arcLift(o, nikoWorldX)
    if (arc > 0) lift = Math.max(lift, arc + Math.max(0, heightAt(o.x + 3) - ground))
  }
  return lift
}

/**
 * Runs Niko across [fromWx, toWx] (world x of his sprite's left edge) and counts overlaps with
 * decoration obstacles. `maxTop` is the topmost sprite row reached (smallest y) in the strip.
 */
export function simulateDecoration(
  marks: readonly ZoneMark[],
  fromWx: number,
  toWx: number,
): { collisions: number; maxTop: number } {
  let collisions = 0
  let maxTop = Infinity
  for (let wx = fromWx; wx <= toWx; wx++) {
    const lift = liftAt(marks, wx)
    const ground = heightAt(wx + 9)
    maxTop = Math.min(maxTop, BASE_Y - ground - NIKO_H - lift - 1)
    for (const o of obstaclesNear(marks, wx, 40)) {
      const overlaps = wx + FOOT_X < o.x + o.w && wx + FOOT_X + FOOT_W > o.x
      if (overlaps && ground + lift < heightAt(o.x + 3) + o.h) collisions++
    }
  }
  return { collisions, maxTop }
}
