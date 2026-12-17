import { useEffect, useRef, useState } from 'react';
import { projects } from '@/lib/portfolio-data';
import { featureStage } from '../models/stage';

/** Stage select: which project is featured, the swap animation, and the briefing dialog. */
export function useStageSelectViewModel() {
  const [order, setOrder] = useState(() => projects.map((_, i) => i));
  const [popping, setPopping] = useState<number[]>([]);
  const [briefingOpen, setBriefingOpen] = useState(false);
  const popTimer = useRef(0);
  const center = order[0];

  const feature = (project: number) => {
    if (project === center) return;
    setOrder((current) => featureStage(current, project));
    setPopping([project, center]);
    window.clearTimeout(popTimer.current);
    popTimer.current = window.setTimeout(() => setPopping([]), 320);
  };
  const cycle = (delta: number) =>
    feature((center + delta + projects.length) % projects.length);

  useEffect(() => () => window.clearTimeout(popTimer.current), []);

  return {
    order,
    project: projects[center],
    popping,
    cycle,
    feature,
    briefingOpen,
    openBriefing: () => setBriefingOpen(true),
    closeBriefing: () => setBriefingOpen(false),
  };
}
