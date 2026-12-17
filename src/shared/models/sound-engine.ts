import { SOUND_CUES, type SoundCue } from './sound-cues'

export type SoundEngine = { play(cue: SoundCue): void }

export function createSoundEngine(context: AudioContext): SoundEngine {
  return {
    play(cue) {
      const now = context.currentTime

      for (const tone of SOUND_CUES[cue]) {
        const start = now + tone.startMs / 1000
        const end = now + (tone.startMs + tone.durationMs) / 1000
        const oscillator = context.createOscillator()
        const envelope = context.createGain()

        oscillator.type = tone.wave
        oscillator.frequency.setValueAtTime(tone.frequency, start)
        envelope.gain.setValueAtTime(0.0001, start)
        envelope.gain.linearRampToValueAtTime(tone.gain, start + 0.005)
        envelope.gain.exponentialRampToValueAtTime(0.0001, end)

        oscillator.connect(envelope)
        envelope.connect(context.destination)
        oscillator.start(start)
        oscillator.stop(end + 0.02)
      }
    },
  }
}
