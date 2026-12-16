import { useEffect, useRef, useState } from 'react';
import { projects } from '@/lib/portfolio-data';
import { featureStage } from '../models/stage';

/** Stage select: which project is featured, the swap animation, and the briefing dialog. */
export function useStageSelectViewModel() {
  const [order, setOrder] = useState(() => projects.map((_, i) => i));
  const [popping, setPopping] = useState<number[]>([]);
  const [briefingOpen, setBriefingOpen] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const refocus = useRef<'prev' | 'next' | null>(null);
  const popTimer = useRef(0);
  const center = order[0];

  const feature = (project: number) => {
    if (project === center) return;
    setOrder((current) => featureStage(current, project));
    setPopping([project, center]);
    window.clearTimeout(popTimer.current);
    popTimer.current = window.setTimeout(() => setPopping([]), 320);
  };
  const cycle = (delta: number) => {
    refocus.current = delta > 0 ? 'next' : 'prev';
    feature((center + delta + projects.length) % projects.length);
  };
  const featureFromCard = (project: number) => {
    refocus.current = 'next';
    feature(project);
  };

  // The featured card remounts after a swap; put focus back on the same control in the new center.
  useEffect(() => {
    const which = refocus.current;
    if (!which) return;
    refocus.current = null;
    grid.current
      ?.querySelector<HTMLButtonElement>(`.stage.f .stage-arrow.${which}`)
      ?.focus();
  }, [center]);

  useEffect(() => () => window.clearTimeout(popTimer.current), []);

  const openBriefing = (from: HTMLElement) => {
    opener.current = from;
    setBriefingOpen(true);
  };
  const closeBriefing = () => setBriefingOpen(false);
  /** The native dialog closed (Esc or close()); return focus to the button that opened it. */
  const onBriefingClosed = () => {
    setBriefingOpen(false);
    opener.current?.focus();
  };

  return {
    order,
    project: projects[center],
    popping,
    grid,
    cycle,
    featureFromCard,
    briefingOpen,
    openBriefing,
    closeBriefing,
    onBriefingClosed,
  };
}
