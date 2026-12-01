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
  zoneMix,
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

// Reused across frames so the loop allocates nothing.
let fromZone: ZoneId[] = []
let toZone: ZoneId[] = []
let levels = new Float32Array(0)
let columnTops = new Int16Array(0)
const farBuffers = new Map<ZoneId, Uint32Array>()

function ensureScratch(W: number) {
  if (levels.length >= W) return
  fromZone = Array.from({ length: W }, () => 'street' as ZoneId)
  toZone = Array.from({ length: W }, () => 'street' as ZoneId)
  levels = new Float32Array(W)
  columnTops = new Int16Array(W)
}

function farBuffer(zone: ZoneId, size: number): Uint32Array {
  let buffer = farBuffers.get(zone)
  if (!buffer || buffer.length !== size) {
    buffer = new Uint32Array(size)
    farBuffers.set(zone, buffer)
  }
  return buffer
}

/** Ports the prototype's `drawRunner`: blended zones, terrain, props, obstacles, crystal, followers, Niko. */
export function composeRunnerFrame(
  out: Uint32Array,
  W: number,
  state: RunnerFrameState,
): { nikoBox: NikoBox } {
  const { marks, reduced, game } = state
  const t = reduced ? 0 : state.t
  const wx0 = Math.floor(state.world)
  const nikoX = game ? GAME.NIKO_X : nikoXFor(W)
  const size = W * STRIP_H
  ensureScratch(W)

  const used = new Set<ZoneId>()
  const mix1: ZoneMix = { from: 'street', to: 'street', lv: 1 }
  for (let x = 0; x < W; x++) {
    const m = zoneMix(marks, wx0 + x)
    fromZone[x] = m.from
    toZone[x] = m.to
    levels[x] = m.lv
    used.add(m.from)
    used.add(m.to)
    const top = BASE_Y - heightAt(wx0 + x)
    columnTops[x] = top
    mix1.from = m.from
    mix1.to = m.to
    mix1.lv = m.lv
    for (let y = 0; y < STRIP_H; y++) {
      const zone = ZONES[pickZone(mix1, wx0 + x, y)]
      out[y * W + x] =
        y < top
          ? mix(wx0 + x, y, zone.sky[0], zone.sky[1], zone.sky[2])
          : groundColor(zone.ground, wx0 + x, y, y - top)
    }
  }

  for (const zone of used) {
    const buffer = farBuffer(zone, size)
    buffer.fill(0)
    drawFar(buffer, W, BASE_Y - 2, ZONES[zone].far, wx0, t)
  }
  for (let x = 0; x < W; x++) {
    mix1.from = fromZone[x]
    mix1.to = toZone[x]
    mix1.lv = levels[x]
    for (let y = 0; y < columnTops[x]; y++) {
      const v = farBuffers.get(pickZone(mix1, wx0 + x, y))![y * W + x]
      if (v) out[y * W + x] = v
    }
  }

  const crystals = game ? [] : marks.filter((m) => m.zone === 'save').map(crystalX)
  for (let c = Math.floor(wx0 / CHUNK) - 1; c * CHUNK < wx0 + W + CHUNK; c++) {
    const prop = chunkProp(marks, c)
    if (prop && !crystals.some((cx) => prop.x > cx - 16 && prop.x < cx + 16)) {
      const sprite = PROP_SPRITES[prop.kind]
      let pal = sprite.pal
      if (sprite.blink && !reduced) {
        const { glyph, a, b } = sprite.blink
        pal = { ...pal, [glyph]: Math.floor(t / 420 + c) % 2 ? a : b }
      }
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
  for (const cx of crystals) {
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
  paintSprite(out, W, nikoRows(pose, t % 3200 < 140), nikoX, y, NIKO_PAL)

  return { nikoBox: { x: nikoX, y, w: NIKO_W, h: NIKO_H } }
}
