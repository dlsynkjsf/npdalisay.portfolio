import type { ZoneId } from '@/lib/portfolio-data'
import { AI_TILE_COLORS, type AiMarkId } from '@/src/shared/models/ai-marks'
import { NIKO_H, NIKO_PAL, NIKO_W, nikoRows } from '@/src/shared/models/niko-sprite'
import { PAL, mix, paintSprite, type SpritePalette } from '@/src/shared/models/pixel'
import { GAME, type GameState } from './game'
import {
  BASE_Y,
  CHUNK,
  STRIP_H,
  chunkObstacle,
  chunkProp,
  crystalX,
  heightAt,
  liftAt,
  pickZone,
  nikoXFor,
  zoneMixInto,
  type ZoneMark,
  type ZoneMix,
} from './world'
import { groundColor, drawFar, OBSTACLE_SPRITES, PROP_SPRITES, SAVE_CRYSTAL, ZONES } from './zone-art'

export type RunnerFrameState = {
  world: number
  marks: readonly ZoneMark[]
  moving: boolean
  t: number
  reduced: boolean
  followers: boolean
  game?: GameState
}

export type NikoBox = { x: number; y: number; w: number; h: number }

const FOLLOWER_ORDER: readonly AiMarkId[] = ['claude', 'openai', 'copilot', 'gemini']
const FOLLOWER_SIZE = 8
const FOLLOWER_GAP = 6

const TILE: Record<AiMarkId, readonly string[]> = {
  claude: ['.OOOOOO.', 'OFBBBBFO', 'OBFBBFBO', 'OBBFFBBO', 'OBBFFBBO', 'OBFBBFBO', 'OFBBBBFO', '.OOOOOO.'],
  openai: ['.OOOOOO.', 'OBFFFFBO', 'OFBBBBFO', 'OFBFFBFO', 'OFBFFBFO', 'OFBBBBFO', 'OBFFFFBO', '.OOOOOO.'],
  copilot: ['.OOOOOO.', 'OBFFFFBO', 'OFBFFBFO', 'OFFFFFFO', 'OFBFFBFO', 'OBFBBFBO', 'OBBBBBBO', '.OOOOOO.'],
  gemini: ['.OOOOOO.', 'OBBFFBBO', 'OBBFFBBO', 'OFFFFFFO', 'OFFFFFFO', 'OBBFFBBO', 'OBBFFBBO', '.OOOOOO.'],
}
const TILE_PAL = Object.fromEntries(
  FOLLOWER_ORDER.map((id) => [
    id,
    { O: PAL.ink, B: PAL[AI_TILE_COLORS[id].bg], F: PAL[AI_TILE_COLORS[id].fg] } satisfies SpritePalette,
  ]),
) as unknown as Record<AiMarkId, SpritePalette>

const ZONE_IDS = Object.keys(ZONES) as ZoneId[]

/** Both blink colors per prop kind, built once: index 0 is `b`, index 1 is `a`. */
const BLINK_PALS: Record<string, readonly [SpritePalette, SpritePalette] | undefined> = Object.fromEntries(
  Object.entries(PROP_SPRITES).map(([kind, sprite]) => [
    kind,
    sprite.blink
      ? ([
          { ...sprite.pal, [sprite.blink.glyph]: sprite.blink.b },
          { ...sprite.pal, [sprite.blink.glyph]: sprite.blink.a },
        ] as const)
      : undefined,
  ]),
)

/** Buffers reused across frames. The caller owns one per canvas and passes it to every frame. */
export type RunnerScratch = {
  capacity: number
  fromZone: ZoneId[]
  toZone: ZoneId[]
  levels: Float32Array
  columnTops: Int16Array
  mix: ZoneMix
  used: Record<ZoneId, boolean>
  crystals: number[]
  farBuffers: Map<ZoneId, Uint32Array>
}

export function createRunnerScratch(W = 0): RunnerScratch {
  return {
    capacity: W,
    fromZone: Array.from({ length: W }, () => 'street' as ZoneId),
    toZone: Array.from({ length: W }, () => 'street' as ZoneId),
    levels: new Float32Array(W),
    columnTops: new Int16Array(W),
    mix: { from: 'street', to: 'street', lv: 1 },
    used: Object.fromEntries(ZONE_IDS.map((id) => [id, false])) as Record<ZoneId, boolean>,
    crystals: [],
    farBuffers: new Map(),
  }
}

function ensureScratch(scratch: RunnerScratch, W: number) {
  if (scratch.capacity >= W) return
  const fresh = createRunnerScratch(W)
  scratch.capacity = W
  scratch.fromZone = fresh.fromZone
  scratch.toZone = fresh.toZone
  scratch.levels = fresh.levels
  scratch.columnTops = fresh.columnTops
}

function farBuffer(scratch: RunnerScratch, zone: ZoneId, size: number): Uint32Array {
  let buffer = scratch.farBuffers.get(zone)
  if (!buffer || buffer.length !== size) {
    buffer = new Uint32Array(size)
    scratch.farBuffers.set(zone, buffer)
  }
  return buffer
}

function nearCrystal(crystals: readonly number[], x: number): boolean {
  for (let i = 0; i < crystals.length; i++) if (x > crystals[i] - 16 && x < crystals[i] + 16) return true
  return false
}

/**
 * Ports the prototype's `drawRunner`: blended zones, terrain, props, obstacles, crystal, followers, Niko.
 * All typed buffers and per-column state live in `scratch`. Per frame it still allocates the small
 * chunk prop/obstacle records (about 30) and the returned `nikoBox`.
 */
export function composeRunnerFrame(
  out: Uint32Array,
  W: number,
  state: RunnerFrameState,
  scratch: RunnerScratch,
): { nikoBox: NikoBox } {
  const { marks, reduced, game } = state
  const t = reduced ? 0 : state.t
  const wx0 = Math.floor(state.world)
  const nikoX = game ? GAME.NIKO_X : nikoXFor(W)
  const size = W * STRIP_H
  ensureScratch(scratch, W)
  const { fromZone, toZone, levels, columnTops, mix: mix1, used, crystals } = scratch
  for (let i = 0; i < ZONE_IDS.length; i++) used[ZONE_IDS[i]] = false
  for (let x = 0; x < W; x++) {
    zoneMixInto(mix1, marks, wx0 + x)
    fromZone[x] = mix1.from
    toZone[x] = mix1.to
    levels[x] = mix1.lv
    used[mix1.from] = true
    used[mix1.to] = true
    const top = BASE_Y - heightAt(wx0 + x)
    columnTops[x] = top
    for (let y = 0; y < STRIP_H; y++) {
      const zone = ZONES[pickZone(mix1, wx0 + x, y)]
      out[y * W + x] =
        y < top
          ? mix(wx0 + x, y, zone.sky[0], zone.sky[1], zone.sky[2])
          : groundColor(zone.ground, wx0 + x, y, y - top)
    }
  }

  for (let i = 0; i < ZONE_IDS.length; i++) {
    const zone = ZONE_IDS[i]
    if (!used[zone]) continue
    const buffer = farBuffer(scratch, zone, size)
    buffer.fill(0)
    drawFar(buffer, W, BASE_Y - 2, ZONES[zone].far, wx0, t)
  }
  for (let x = 0; x < W; x++) {
    mix1.from = fromZone[x]
    mix1.to = toZone[x]
    mix1.lv = levels[x]
    for (let y = 0; y < columnTops[x]; y++) {
      const v = scratch.farBuffers.get(pickZone(mix1, wx0 + x, y))![y * W + x]
      if (v) out[y * W + x] = v
    }
  }

  crystals.length = 0
  if (!game) for (let i = 0; i < marks.length; i++) if (marks[i].zone === 'save') crystals.push(crystalX(marks[i]))
  for (let c = Math.floor(wx0 / CHUNK) - 1; c * CHUNK < wx0 + W + CHUNK; c++) {
    const prop = chunkProp(marks, c)
    if (prop && !nearCrystal(crystals, prop.x)) {
      const sprite = PROP_SPRITES[prop.kind]
      const blinkPals = reduced ? undefined : BLINK_PALS[prop.kind]
      const pal = blinkPals ? blinkPals[Math.floor(t / 420 + c) % 2 ? 1 : 0] : sprite.pal
      paintSprite(out, W, sprite.rows, prop.x - wx0, BASE_Y - heightAt(prop.x + 2) - sprite.rows.length, pal)
    }
    const obstacle = game ? null : chunkObstacle(marks, c)
    if (obstacle) {
      const sprite = OBSTACLE_SPRITES[obstacle.kind]
      paintSprite(out, W, sprite.rows, obstacle.x - wx0, BASE_Y - heightAt(obstacle.x + 3) - sprite.rows.length, sprite.pal)
    }
  }

  if (game) {
    for (const obstacle of game.obstacles) {
      if (obstacle.x >= wx0 + W) break
      const sprite = OBSTACLE_SPRITES[obstacle.kind]
      paintSprite(out, W, sprite.rows, obstacle.x - wx0, BASE_Y - heightAt(obstacle.x + 3) - obstacle.h, sprite.pal)
    }
  }

  const crystalFrame = SAVE_CRYSTAL.frames[Math.floor(t / 450) % 2]
  for (let i = 0; i < crystals.length; i++) {
    const cx = crystals[i]
    paintSprite(out, W, crystalFrame, cx - wx0, BASE_Y - heightAt(cx + 6) - crystalFrame.length, SAVE_CRYSTAL.pal)
  }

  if (state.followers) {
    for (let i = FOLLOWER_ORDER.length - 1; i >= 0; i--) {
      const x = nikoX - FOLLOWER_GAP - FOLLOWER_SIZE - i * (FOLLOWER_SIZE + FOLLOWER_GAP)
      // He hops over obstacles when he reaches them, so each tile lands one step behind the last.
      const lift = reduced ? 0 : liftAt(marks, wx0 + x + FOLLOWER_SIZE / 2 - NIKO_W / 2)
      const feet = BASE_Y - heightAt(wx0 + x + FOLLOWER_SIZE / 2)
      paintSprite(out, W, TILE[FOLLOWER_ORDER[i]], x, feet - FOLLOWER_SIZE - lift, TILE_PAL[FOLLOWER_ORDER[i]])
    }
  }

  const lift = game ? Math.round(game.y) : reduced ? 0 : liftAt(marks, wx0 + nikoX)
  const pose = (game ? !game.grounded : lift > 1) ? 'jump' : !state.moving || reduced ? 'idle' : Math.floor(state.world / 5) % 2 ? 'runA' : 'runB'
  const feet = BASE_Y - heightAt(wx0 + nikoX + NIKO_W / 2)
  const y = feet - NIKO_H - lift - (pose === 'runB' ? 1 : 0)
  paintSprite(out, W, nikoRows(pose, !reduced && t % 3200 < 140), nikoX, y, NIKO_PAL)

  return { nikoBox: { x: nikoX, y, w: NIKO_W, h: NIKO_H } }
}
