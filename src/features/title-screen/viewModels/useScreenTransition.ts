import { useRef, useState } from 'react';
import { useReducedMotion } from '@/src/shared/viewModels/motion';
import type { SectionId } from '@/src/shared/models/sections';
import { useSound } from '@/src/shared/viewModels/sound';
import {
  createStartController,
  type StartSteps,
} from '../models/start-sequence';

export type ScreenWipeHandle = {
  cover(): Promise<void>;
  reveal(): Promise<void>;
};

/** One controller and overlay survive the navbar, title and game changing underneath. */
export function useScreenTransition(
  enterGame: () => void,
  sectionTarget: (
    id: SectionId,
    updateHistory: boolean,
  ) => Pick<StartSteps, 'jumpTo' | 'focusTarget'>,
) {
  const { play } = useSound();
  const reduced = useReducedMotion();
  const [controller] = useState(createStartController);
  const [starting, setStarting] = useState(false);
  const wipeRef = useRef<ScreenWipeHandle>(null);
  function transition(target: SectionId | 'game', fromLink = false) {
    if (controller.running) return;
    const section = target === 'game' ? null : sectionTarget(target, fromLink);
    setStarting(true);
    void controller
      .start(
        {
          playCue: () => play(fromLink ? 'blip' : 'start'),
          cover: async () => {
            await wipeRef.current?.cover();
          },
          jumpTo: section ? section.jumpTo : enterGame,
          focusTarget: () => section?.focusTarget(),
          reveal: async () => {
            await wipeRef.current?.reveal();
          },
        },
        reduced,
      )
      .catch((error: unknown) => {
        console.error('Screen transition failed.', error);
      })
      .finally(() => setStarting(false));
  }

  return {
    wipeRef,
    starting,
    start: () => transition('about'),
    navigate: (id: SectionId) => transition(id, true),
    startGame: () => transition('game'),
  };
}
