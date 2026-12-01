import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import type { SoundCue } from '../models/sound-cues'
import { createSoundEngine } from '../models/sound-engine'
import { readSoundPreference, writeSoundPreference } from '../models/sound-preference'

type SoundControls = {
  enabled: boolean
  toggle: () => void
  play: (cue: SoundCue) => void
}

const SoundContext = createContext<SoundControls | null>(null)

function sessionStorageIfAvailable(): Storage | undefined {
  try {
    return window.sessionStorage
  } catch {
    return undefined
  }
}

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(() => readSoundPreference(sessionStorageIfAvailable()))
  const enabledRef = useRef(enabled)
  const audioRef = useRef<AudioContext | null>(null)

  const play = useCallback((cue: SoundCue) => {
    if (!enabledRef.current) return

    try {
      const audio = audioRef.current ??= new AudioContext()
      if (audio.state === 'suspended') {
        void audio.resume().catch(() => {
          // A later gesture can retry playback.
        })
      }
      createSoundEngine(audio).play(cue)
    } catch {
      // Keep the controls usable if Web Audio is unavailable.
    }
  }, [])

  const toggle = useCallback(() => {
    const next = !enabledRef.current
    enabledRef.current = next
    setEnabled(next)
    writeSoundPreference(sessionStorageIfAvailable(), next)
    if (next) play('blip')
  }, [play])

  return <SoundContext.Provider value={{ enabled, toggle, play }}>{children}</SoundContext.Provider>
}

export function useSound(): SoundControls {
  const sound = useContext(SoundContext)
  if (!sound) throw new Error('useSound must be used inside SoundProvider')
  return sound
}
