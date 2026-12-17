export type SoundCue =
  | 'start'
  | 'blip'
  | 'spark'
  | 'select'
  | 'boing'
  | 'open'
  | 'close'
  | 'sent'
  | 'error'
  | 'jump'
  | 'hit'
  | 'milestone'

export type Tone = {
  frequency: number
  startMs: number
  durationMs: number
  wave: OscillatorType
  gain: number
}

export const MAX_CUE_GAIN = 0.12
export const MAX_SPARK_GAIN = 0.04
export const MAX_CUE_DURATION_MS = 900

export const SOUND_CUES: Record<SoundCue, readonly Tone[]> = {
  start: [
    { frequency: 523, startMs: 0, durationMs: 90, wave: 'square', gain: 0.07 },
    { frequency: 659, startMs: 90, durationMs: 90, wave: 'square', gain: 0.07 },
    { frequency: 784, startMs: 180, durationMs: 90, wave: 'square', gain: 0.07 },
    { frequency: 1047, startMs: 270, durationMs: 200, wave: 'square', gain: 0.07 },
  ],
  blip: [{ frequency: 880, startMs: 0, durationMs: 60, wave: 'square', gain: 0.07 }],
  spark: [{ frequency: 1568, startMs: 0, durationMs: 30, wave: 'square', gain: 0.025 }],
  select: [
    { frequency: 659, startMs: 0, durationMs: 55, wave: 'square', gain: 0.06 },
    { frequency: 988, startMs: 55, durationMs: 85, wave: 'square', gain: 0.05 },
  ],
  boing: [
    { frequency: 330, startMs: 0, durationMs: 70, wave: 'triangle', gain: 0.07 },
    { frequency: 220, startMs: 60, durationMs: 120, wave: 'triangle', gain: 0.07 },
  ],
  open: [
    { frequency: 392, startMs: 0, durationMs: 60, wave: 'triangle', gain: 0.06 },
    { frequency: 587, startMs: 60, durationMs: 100, wave: 'triangle', gain: 0.06 },
  ],
  close: [
    { frequency: 587, startMs: 0, durationMs: 50, wave: 'triangle', gain: 0.06 },
    { frequency: 392, startMs: 50, durationMs: 80, wave: 'triangle', gain: 0.05 },
  ],
  sent: [
    { frequency: 523, startMs: 0, durationMs: 80, wave: 'triangle', gain: 0.07 },
    { frequency: 784, startMs: 80, durationMs: 80, wave: 'triangle', gain: 0.07 },
    { frequency: 1047, startMs: 160, durationMs: 180, wave: 'triangle', gain: 0.07 },
  ],
  error: [
    { frequency: 311, startMs: 0, durationMs: 95, wave: 'square', gain: 0.06 },
    { frequency: 233, startMs: 95, durationMs: 135, wave: 'square', gain: 0.06 },
  ],
  jump: [
    { frequency: 440, startMs: 0, durationMs: 40, wave: 'square', gain: 0.06 },
    { frequency: 740, startMs: 40, durationMs: 65, wave: 'square', gain: 0.05 },
  ],
  hit: [
    { frequency: 196, startMs: 0, durationMs: 55, wave: 'square', gain: 0.07 },
    { frequency: 110, startMs: 55, durationMs: 115, wave: 'triangle', gain: 0.08 },
  ],
  milestone: [
    { frequency: 784, startMs: 0, durationMs: 75, wave: 'square', gain: 0.06 },
    { frequency: 988, startMs: 75, durationMs: 75, wave: 'square', gain: 0.06 },
    { frequency: 1175, startMs: 150, durationMs: 150, wave: 'square', gain: 0.07 },
  ],
}

export function cueDurationMs(cue: SoundCue): number {
  return Math.max(...SOUND_CUES[cue].map(({ startMs, durationMs }) => startMs + durationMs))
}
