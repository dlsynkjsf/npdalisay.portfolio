export const SOUND_PREFERENCE_KEY = 'arcade-sound'

export function readSoundPreference(storage?: Pick<Storage, 'getItem'>): boolean {
  try {
    return storage?.getItem(SOUND_PREFERENCE_KEY) === 'on'
  } catch {
    return false
  }
}

export function writeSoundPreference(
  storage: Pick<Storage, 'setItem'> | undefined,
  enabled: boolean,
): void {
  try {
    storage?.setItem(SOUND_PREFERENCE_KEY, enabled ? 'on' : 'off')
  } catch {
    // Sound can still be toggled when session storage is unavailable.
  }
}
