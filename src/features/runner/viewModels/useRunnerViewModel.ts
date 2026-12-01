import { useEffect, useMemo, useState } from 'react';
import { RunnerEngine } from '../models/runner-engine';
import { runnerGeometry, zoneForSections, type RunnerGeometry } from '../models/world';

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

function createEngine(): RunnerEngine {
  const { RP, nikoX } = runnerGeometry(document.documentElement.clientWidth);
  return new RunnerEngine(RP, nikoX);
}

export function useRunnerViewModel({ activeSections }: { activeSections: readonly string[] }) {
  const [engine] = useState(createEngine);
  const [visible, setVisible] = useState(false);
  const [geometry, setGeometry] = useState<RunnerGeometry>(() =>
    runnerGeometry(document.documentElement.clientWidth),
  );
  const [reduced, setReduced] = useState(() => window.matchMedia(REDUCED_QUERY).matches);
  const sectionKey = activeSections.join('|');
  const sectionZone = useMemo(
    () => zoneForSections(sectionKey ? sectionKey.split('|') : []),
    [sectionKey],
  );

  useEffect(() => {
    const query = window.matchMedia(REDUCED_QUERY);
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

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
      const dy = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      engine.scroll(dy, performance.now());
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [engine, reduced]);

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
