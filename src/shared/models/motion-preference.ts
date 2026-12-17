const KEY = 'arcade-reduced-motion';
type PreferenceStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** A null override follows the device, including changes during the visit. */
export function motionPreference(system: boolean, override: boolean | null) {
  const reduced = override ?? system;
  const next = !reduced;
  return {
    reduced,
    nextOverride: next === system ? null : next,
  };
}

export function readMotionPreference(
  storage?: PreferenceStorage,
): boolean | null {
  try {
    const value = storage?.getItem(KEY);
    if (value === 'on' || value === 'off') return value === 'on';
  } catch {
    // Fall back to the system preference if browser storage is unavailable.
  }
  return null;
}

export function saveMotionPreference(
  storage: PreferenceStorage | undefined,
  override: boolean | null,
) {
  try {
    if (override === null) storage?.removeItem(KEY);
    else storage?.setItem(KEY, override ? 'on' : 'off');
  } catch {
    // In-memory toggling still works without persistence.
  }
}
