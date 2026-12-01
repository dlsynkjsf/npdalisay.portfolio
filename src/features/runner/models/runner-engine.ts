import type { ZoneId } from '@/lib/portfolio-data'
import { NIKO_W } from '@/src/shared/models/niko-sprite'
import {
  AUTO_RUN_SPEED,
  BLEND,
  catchUpTarget,
  collapseMarks,
  markForSectionChange,
  type ZoneMark,
} from './world'

export const MOVING_HOLD_MS = 160

/** The runner's mutable world: scroll position, zone marks, and the party followers. */
export class RunnerEngine {
  world = 0
  marks: readonly ZoneMark[] = [{ at: -1e9, zone: 'street' }]
  zone: ZoneId = 'street'
  followers = false
  private lastMove = -Infinity

  constructor(
    public RP: number,
    public nikoX: number,
  ) {}

  isMoving(now: number): boolean {
    return now - this.lastMove < MOVING_HOLD_MS
  }

  /** Scroll distance in either direction pushes the world forward. */
  scroll(dy: number, now: number): void {
    this.world += Math.abs(dy) / (this.RP * 1.6)
    this.lastMove = now
    this.settle()
  }

  /** Auto-runs toward the latest zone's catch-up point. */
  advance(dtMs: number, now: number): void {
    const target = catchUpTarget(this.marks, this.nikoX)
    if (this.world >= target) return
    this.world = Math.min(target, this.world + dtMs * AUTO_RUN_SPEED)
    this.lastMove = now
    this.settle()
  }

  setZone(zone: ZoneId, instant: boolean): void {
    this.zone = zone
    if (!instant) {
      this.marks = [...this.marks, markForSectionChange(this.world, this.nikoX, zone)]
    } else if (zone === 'save') {
      // Static scene: the crystal stands just right of Niko, with no blend band on screen.
      this.marks = [{ at: -1e9, zone }, { at: Math.floor(this.world) + this.nikoX - 36, zone }]
    } else {
      this.marks = [{ at: -1e9, zone }]
    }
    this.settle()
  }

  /** Clamps at the save crystal, notes the first visit to the server room, and drops old marks. */
  private settle(): void {
    const latest = this.marks[this.marks.length - 1]
    if (latest.zone === 'save') {
      this.world = Math.min(this.world, catchUpTarget(this.marks, this.nikoX))
    }
    if (!this.followers) {
      const center = this.world + this.nikoX + NIKO_W / 2
      this.followers = this.marks.some((m) => m.zone === 'server' && m.at - BLEND <= center)
    }
    this.marks = collapseMarks(this.marks, this.world)
  }
}
