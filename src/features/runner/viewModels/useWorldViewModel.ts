import { useCallback, useLayoutEffect, useState } from 'react';
import { browserStorage } from '@/src/shared/viewModels/browser-storage';
import { useReducedMotion } from '@/src/shared/viewModels/motion';
import { useSound } from '@/src/shared/viewModels/sound';
import { createWorldSession } from './world-session';

export function useWorldViewModel() {
  const { play } = useSound();
  const reduced = useReducedMotion();
  const [session] = useState(() =>
    createWorldSession(play, browserStorage('localStorage')),
  );
  const [game, setGame] = useState(false);
  if (reduced && game) setGame(false);

  useLayoutEffect(() => {
    session.configure(game, reduced);
  }, [session, game, reduced]);

  const startGame = useCallback(() => {
    if (!reduced) setGame(true);
  }, [reduced]);
  const exitGame = useCallback(() => setGame(false), []);

  return { game, session, startGame, exitGame };
}
