import { useCallback, useEffect, useRef, useState } from 'react';
import type { ZoneId } from '@/lib/portfolio-data';
import { REDUCED_MOTION_QUERY } from '@/src/shared/hooks/useMediaQuery';
import type { SoundCue } from '@/src/shared/models/sound-cues';
import { useSound } from '@/src/shared/viewModels/sound';
import { readBest, writeBest } from '../models/best-score';

function bestStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/** The content section crossing the middle of the viewport. */
function sectionAtMiddle(): HTMLElement | undefined {
  const middle = window.innerHeight * 0.5;
  return [...document.querySelectorAll<HTMLElement>('[data-zone]')].find(
    (el) => {
      const rect = el.getBoundingClientRect();
      return rect.top <= middle && rect.bottom > middle;
    },
  );
}

function zoneAtMiddle(): ZoneId {
  return (sectionAtMiddle()?.dataset.zone as ZoneId | undefined) ?? 'street';
}

/** Background world state: the current scene, the optional runner game, and its best score. */
export function useWorldViewModel() {
  const { play } = useSound();
  const [zone, setZone] = useState<ZoneId>('street');
  const [game, setGame] = useState(false);
  const wasGame = useRef(false);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      setZone(zoneAtMiddle());
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  // Turning on reduced motion mid-run ends the game; the world falls back to a static frame.
  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const stop = () => {
      if (query.matches) setGame(false);
    };
    query.addEventListener('change', stop);
    return () => query.removeEventListener('change', stop);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('game', game);
    if (game === wasGame.current) return;
    wasGame.current = game;
    // Focus follows the mode: into the game's Exit button, then back to the visible gamepad button,
    // or to the current section heading when reduced motion has removed the launcher.
    requestAnimationFrame(() => {
      if (game) {
        document.querySelector<HTMLElement>('.game-ui .exit')?.focus();
        return;
      }
      const launcher = [
        ...document.querySelectorAll<HTMLElement>('.gamepad'),
      ].find((el) => el.offsetParent !== null);
      (
        launcher ?? sectionAtMiddle()?.querySelector<HTMLElement>('h2')
      )?.focus();
    });
  }, [game]);

  const startGame = useCallback(() => {
    if (!window.matchMedia(REDUCED_MOTION_QUERY).matches) setGame(true);
  }, []);
  const exitGame = useCallback(() => setGame(false), []);
  const loadBest = useCallback(() => readBest(bestStorage()), []);
  const saveBest = useCallback(
    (score: number) => writeBest(bestStorage(), score),
    [],
  );
  const cue = useCallback((name: SoundCue) => play(name), [play]);

  return { zone, game, startGame, exitGame, loadBest, saveBest, cue };
}
