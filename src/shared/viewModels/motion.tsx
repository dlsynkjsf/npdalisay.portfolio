import { createContext, useContext, useState, type ReactNode } from 'react';
import { browserStorage } from './browser-storage';
import { useMediaQuery } from '../hooks/useMediaQuery';
import {
  motionPreference,
  readMotionPreference,
  saveMotionPreference,
} from '../models/motion-preference';

type Controls = {
  reduced: boolean;
  policy: 'user' | 'always' | 'never';
  toggle: () => void;
};

const MotionContext = createContext<Controls | null>(null);

export function MotionProvider({ children }: { children: ReactNode }) {
  const system = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [override, setOverride] = useState(() =>
    readMotionPreference(browserStorage('localStorage')),
  );
  const { reduced, nextOverride } = motionPreference(system, override);
  const policy = override === null ? 'user' : reduced ? 'always' : 'never';

  function toggle() {
    setOverride(nextOverride);
    saveMotionPreference(browserStorage('localStorage'), nextOverride);
  }

  return (
    <MotionContext.Provider value={{ reduced, policy, toggle }}>
      {children}
    </MotionContext.Provider>
  );
}

export function useMotionPreference() {
  const controls = useContext(MotionContext);
  if (!controls) throw new Error('MotionProvider is missing');
  return controls;
}

export function useReducedMotion() {
  return useMotionPreference().reduced;
}
