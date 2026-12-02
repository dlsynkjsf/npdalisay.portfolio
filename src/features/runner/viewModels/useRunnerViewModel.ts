import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ZoneId } from '@/lib/portfolio-data';
import { useSound } from '@/src/shared/viewModels/sound';
import { readBest, writeBest } from '../models/best-score';
import {
  createGame,
  gameAvailable,
  stepGame,
  updateGameScroll,
  type GameMode,
  type GameState,
} from '../models/game';
import { RunnerEngine } from '../models/runner-engine';
import {
  runnerGeometry,
  zoneForSections,
  type RunnerGeometry,
  type ZoneMark,
} from '../models/world';

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
const BEST_FLASH_MS = 250;

type GameSession = {
  state: GameState;
  zone: ZoneId;
  marks: readonly ZoneMark[];
  startedAt: number;
  startScroll: number;
  best: number;
  flashUntil: number;
};

function bestStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

function createEngine(): RunnerEngine {
  const { RP, nikoX } = runnerGeometry(document.documentElement.clientWidth);
  return new RunnerEngine(RP, nikoX);
}

export function useRunnerViewModel({
  activeSections,
}: {
  activeSections: readonly string[];
}) {
  const [engine] = useState(createEngine);
  const [visible, setVisible] = useState(false);
  const [geometry, setGeometry] = useState<RunnerGeometry>(() =>
    runnerGeometry(document.documentElement.clientWidth),
  );
  const [reduced, setReduced] = useState(
    () => window.matchMedia(REDUCED_QUERY).matches,
  );
  const [mode, setMode] = useState<GameMode>('decoration');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => readBest(bestStorage()));
  const [announcement, setAnnouncement] = useState('');
  const game = useRef<GameSession | null>(null);
  const input = useRef({ jumpPressed: false, jumpHeld: false });
  const { play } = useSound();
  const sectionKey = activeSections.join('|');
  const sectionZone = useMemo(
    () => zoneForSections(sectionKey ? sectionKey.split('|') : []),
    [sectionKey],
  );

  const exit = useCallback(() => {
    game.current = null;
    input.current.jumpPressed = false;
    input.current.jumpHeld = false;
    setMode('decoration');
    setAnnouncement('');
  }, []);

  const start = useCallback(() => {
    if (
      !gameAvailable(reduced) ||
      !visible ||
      game.current?.state.mode === 'playing'
    )
      return;
    const zone = sectionZone ?? engine.zone;
    const seed = Math.floor(Math.random() * 0x100000000);
    game.current = {
      state: createGame(seed),
      zone,
      marks: [{ at: -1e9, zone }],
      startedAt: performance.now(),
      startScroll: window.scrollY,
      best,
      flashUntil: 0,
    };
    setScore(0);
    setMode('playing');
    setAnnouncement('Runner game started. Press Space to jump.');
  }, [best, engine, reduced, sectionZone, visible]);

  const pressJump = useCallback(() => {
    if (game.current?.state.mode !== 'playing' || input.current.jumpHeld)
      return;
    input.current.jumpPressed = true;
    input.current.jumpHeld = true;
  }, []);

  const releaseJump = useCallback(() => {
    input.current.jumpHeld = false;
  }, []);

  const pauseGame = useCallback(() => {
    input.current.jumpPressed = false;
    input.current.jumpHeld = false;
  }, []);

  const advanceGame = useCallback(
    (dt: number, now: number) => {
      const session = game.current;
      if (!session || session.state.mode === 'over' || dt <= 0) return session;
      const previous = session.state;
      const jumped = previous.grounded && input.current.jumpPressed;
      const next = stepGame(previous, dt, input.current, session.zone);
      input.current.jumpPressed = false;
      session.state = next;

      if (jumped) play('jump');
      if (next.score !== previous.score) {
        setScore(next.score);
        if (Math.floor(next.score / 100) > Math.floor(previous.score / 100))
          play('milestone');
      }

      if (next.mode === 'over') {
        play('hit');
        pauseGame();
        const storage = bestStorage();
        const saved = Math.max(session.best, readBest(storage));
        if (next.score > saved) session.flashUntil = now + BEST_FLASH_MS;
        session.best = Math.max(next.score, saved);
        writeBest(storage, session.best);
        setBest(session.best);
        setMode('over');
        setAnnouncement(
          `Game over. Score ${next.score}. Best ${session.best}.`,
        );
      }
      return session;
    },
    [pauseGame, play],
  );

  useEffect(() => {
    const query = window.matchMedia(REDUCED_QUERY);
    const onChange = () => {
      if (query.matches && game.current) exit();
      setReduced(query.matches);
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [exit]);

  useEffect(() => {
    const onResize = () => {
      const next = runnerGeometry(document.documentElement.clientWidth);
      engine.RP = next.RP;
      engine.nikoX = next.nikoX;
      setGeometry((previous) =>
        previous.W === next.W && previous.RP === next.RP ? previous : next,
      );
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [engine]);

  useEffect(() => {
    const title = document.getElementById('top');
    if (!title) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(title);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced) return;
    let lastScroll = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const now = performance.now();
      const dy = y - lastScroll;
      lastScroll = y;
      engine.scroll(dy, now);
      const session = game.current;
      if (!session) return;
      const { baseline, shouldExit } = updateGameScroll(
        session.startScroll,
        y,
        now - session.startedAt,
      );
      session.startScroll = baseline;
      if (shouldExit) exit();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [engine, exit, reduced]);

  useEffect(() => {
    const zone = sectionZone ?? engine.zone;
    if (zone === engine.zone && !reduced) return;
    engine.setZone(zone, reduced);
  }, [engine, sectionZone, reduced]);

  return {
    visible,
    reduced,
    geometry,
    /** The zone of the section being read; the static frame redraws when it changes. */
    zone: sectionZone,
    engine,
    mode,
    score,
    best,
    announcement,
    start,
    exit,
    pressJump,
    releaseJump,
    pauseGame,
    advanceGame,
    get world() {
      return engine.world;
    },
    get marks() {
      return engine.marks;
    },
    get moving() {
      return engine.isMoving(performance.now());
    },
    get followers() {
      return engine.followers;
    },
    advance(dtMs: number) {
      if (!reduced) engine.advance(dtMs, performance.now());
    },
  };
}
