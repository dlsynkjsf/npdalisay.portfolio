import { expect, it } from 'vitest';
import {
  motionPreference,
  readMotionPreference,
  saveMotionPreference,
} from './motion-preference';

it.each([true, false])(
  'follows the device (%s) until toggled and restores it on the second press',
  (system) => {
    const initial = motionPreference(system, null);
    expect(initial.reduced).toBe(system);
    const toggled = motionPreference(system, initial.nextOverride);
    expect(toggled).toEqual({ reduced: !system, nextOverride: null });
  },
);

it('round-trips both choices and removes the override when returning to the device setting', () => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    },
  };
  for (const pref of [true, false, null]) {
    saveMotionPreference(storage, pref);
    expect(readMotionPreference(storage)).toBe(pref);
  }
  expect(values.size).toBe(0);
});

it('falls back to the device if storage is blocked or invalid', () => {
  const blocked = () => {
    throw new Error('Blocked');
  };
  const storage = { getItem: blocked, setItem: blocked, removeItem: blocked };
  expect(readMotionPreference(storage)).toBeNull();
  expect(() => saveMotionPreference(storage, true)).not.toThrow();
  expect(
    readMotionPreference({ ...storage, getItem: () => 'invalid' }),
  ).toBeNull();
});
