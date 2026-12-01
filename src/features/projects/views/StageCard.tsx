import { useRef } from 'react';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import type { Project } from '@/lib/portfolio-data';
import { useSound } from '@/src/shared/viewModels/sound';
import { projectAccess, stageLabel } from '../models/stage';
import { StageBriefing, StageMedia, StageStack } from './StageBriefing';

export function StageCard({ project }: { project: Project }) {
  const { play } = useSound();
  const scrollRef = useRef<HTMLDivElement>(null);
  const access = projectAccess(project);

  function handleOpenChange(open: boolean) {
    play(open ? 'open' : 'close');
    if (open) {
      requestAnimationFrame(() => scrollRef.current?.scrollTo({ top: 0, left: 0 }));
    }
  }

  return (
    <Dialog onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <button
            type="button"
            className="stage-card arcade-button"
            aria-label={`View ${project.title} project details`}
          />
        }
      >
        <StageMedia project={project} />
        <div className="stage-card-body">
          <div className="stage-card-meta">
            <span className="stage-number">{stageLabel(project.number)}</span>
            <span className="stage-access" data-access={access.kind}>{access.label}</span>
          </div>
          <h3 className="stage-title">{project.title}</h3>
          <p className="stage-subtitle">{project.subtitle}</p>
          <p className="stage-summary">{project.summary}</p>
          <StageStack stack={project.stack} />
          <span className="stage-action">▶ Play stage</span>
        </div>
      </DialogTrigger>
      <StageBriefing project={project} scrollRef={scrollRef} />
    </Dialog>
  );
}
