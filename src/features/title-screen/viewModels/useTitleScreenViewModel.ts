import { useState } from 'react';
import { useReducedMotion } from '@/src/shared/viewModels/motion';
import { useSound } from '@/src/shared/viewModels/sound';

export function useTitleScreenViewModel() {
  const { play } = useSound();
  const reduced = useReducedMotion();
  // Resume idle effects without replaying the power-on when motion returns.
  const [intro, setIntro] = useState(!reduced);
  if (reduced && intro) setIntro(false);
  const [knobHits, setKnobHits] = useState<readonly [number, number]>([
    -Infinity,
    -Infinity,
  ]);

  function hitKnob(i: 0 | 1) {
    const now = performance.now();
    setKnobHits(([left, right]) => (i === 0 ? [now, right] : [left, now]));
    play('boing');
  }

  return {
    intro,
    knobHits,
    hitKnob,
  };
}
