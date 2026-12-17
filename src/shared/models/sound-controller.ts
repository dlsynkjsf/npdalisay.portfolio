import type { SoundCue } from './sound-cues'
import { createSoundEngine } from './sound-engine'
import { readSoundPreference, writeSoundPreference } from './sound-preference'

export function createSoundController({
  createContext,
  storage,
}: {
  createContext: () => AudioContext | null
  storage?: Pick<Storage, 'getItem' | 'setItem'>
}) {
  let enabled = readSoundPreference(storage)
  let audio: AudioContext | null = null

  function play(cue: SoundCue): void {
    if (!enabled) return

    try {
      audio ??= createContext()
    } catch (error) {
      console.warn('Could not create arcade AudioContext', error)
      return
    }
    if (!audio) return

    try {
      if (audio.state === 'suspended') {
        void audio.resume().catch((error: unknown) => {
          console.warn('Could not resume arcade audio', error)
        })
      }
      createSoundEngine(audio).play(cue)
    } catch (error) {
      console.warn(`Could not play arcade sound cue "${cue}"`, error)
    }
  }

  function toggle(): void {
    enabled = !enabled
    writeSoundPreference(storage, enabled)
    if (enabled) play('blip')
  }

  return {
    get enabled() {
      return enabled
    },
    toggle,
    play,
  }
}
