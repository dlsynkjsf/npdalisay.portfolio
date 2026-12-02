import { useRef, useState } from 'react';
import { personal } from '@/lib/portfolio-data';
import { useSound } from '@/src/shared/viewModels/sound';
import { createStartController } from '../models/start-sequence';

export type ScreenWipeHandle = {
  cover(): Promise<void>;
  reveal(): Promise<void>;
};

export function useTitleScreenViewModel() {
  const { play } = useSound();
  const [controller] = useState(createStartController);
  const [starting, setStarting] = useState(false);
  const wipeRef = useRef<ScreenWipeHandle>(null);
  const [knobHits, setKnobHits] = useState<readonly [number, number]>([
    -Infinity,
    -Infinity,
  ]);

  function start() {
    if (controller.running) return;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    setStarting(true);
    void controller
      .start(
        {
          playCue: () => play('start'),
          cover: async () => {
            await wipeRef.current?.cover();
          },
          jumpTo: () =>
            document
              .getElementById('about')
              ?.scrollIntoView({ behavior: 'instant' }),
          focusTarget: () =>
            document
              .getElementById('about-title')
              ?.focus({ preventScroll: true }),
          reveal: async () => {
            await wipeRef.current?.reveal();
          },
        },
        reduced,
      )
      .catch((error: unknown) => {
        console.error('Failed to run the Press Start sequence.', error);
      })
      .finally(() => setStarting(false));
  }

  function hitKnob(i: 0 | 1) {
    const now = performance.now();
    setKnobHits(([left, right]) => (i === 0 ? [now, right] : [left, now]));
    play('boing');
  }

  return {
    start,
    starting,
    wipeRef,
    resumeHref: personal.resume,
    knobHits,
    hitKnob,
  };
}
