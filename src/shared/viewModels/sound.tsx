import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { createSoundController } from '../models/sound-controller'
import type { SoundCue } from '../models/sound-cues'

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
  const [controller] = useState(() => createSoundController({
    createContext: () => typeof AudioContext === 'undefined' ? null : new AudioContext(),
    storage: sessionStorageIfAvailable(),
  }))
  const [enabled, setEnabled] = useState(controller.enabled)

  const toggle = useCallback(() => {
    controller.toggle()
    setEnabled(controller.enabled)
  }, [controller])

  return (
    <SoundContext.Provider value={{ enabled, toggle, play: controller.play }}>
      {children}
    </SoundContext.Provider>
  )
}

export function useSound(): SoundControls {
  const sound = useContext(SoundContext)
  if (!sound) throw new Error('useSound must be used inside SoundProvider')
  return sound
}
