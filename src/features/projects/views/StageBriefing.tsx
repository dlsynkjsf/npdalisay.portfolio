import type { RefObject } from 'react';
import { ArrowUpRight, Globe2 } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Project } from '@/lib/portfolio-data';
import { stageLabel } from '../models/stage';

function fitDialogTitle(title: HTMLHeadingElement | null) {
  if (!title) return;

  let active = true;
  const fit = () => {
    if (!active || !title.clientWidth) return;
    title.style.removeProperty('font-size');
    title.style.whiteSpace = 'nowrap';
    const preferredSize = Number.parseFloat(getComputedStyle(title).fontSize);
    const scale = Math.min(1, title.clientWidth / title.scrollWidth);
    title.style.fontSize = `${Math.max(24, preferredSize * scale)}px`;
    title.style.whiteSpace = 'normal';
  };

  const observer = new ResizeObserver(fit);
  observer.observe(title);
  void document.fonts.ready.then(fit);
  fit();

  return () => {
    active = false;
    observer.disconnect();
  };
}

export function StageMedia({ project }: { project: Project }) {
  return (
    <div className="stage-media" data-image-focus={project.imageFocus}>
      {project.image && (
        <img src={project.image} alt={`${project.title} project preview`} loading="lazy" />
      )}
      {(!project.image || project.placeholder) && (
        <span className="stage-placeholder">
          {project.placeholder ? 'IMAGE PLACEHOLDER' : 'PROJECT IMAGE SLOT'}
        </span>
      )}
    </div>
  );
}

export function StageStack({ stack }: { stack: Project['stack'] }) {
  return (
    <div className="stage-stack">
      {stack.map((item) => <span key={item}>{item}</span>)}
    </div>
  );
}

export function StageBriefing({
  project,
  scrollRef,
}: {
  project: Project;
  scrollRef: RefObject<HTMLDivElement | null>;
}) {
  const details = [
    ['Challenge', project.challenge],
    ['My role', project.role],
    ['Approach', project.approach],
    ['Outcome', project.outcome],
  ];

  return (
    <DialogContent initialFocus={scrollRef} className="stage-briefing pixel-panel" showCloseButton>
      <DialogHeader className="stage-briefing-header">
        <div className="stage-briefing-meta">
          <span>{stageLabel(project.number)}</span>
          <span>Stage briefing</span>
        </div>
        <DialogTitle ref={fitDialogTitle} className="stage-briefing-title">{project.title}</DialogTitle>
      </DialogHeader>
      <div ref={scrollRef} className="stage-briefing-body" tabIndex={-1}>
        <DialogDescription className="stage-briefing-subtitle">{project.subtitle}</DialogDescription>
        <StageMedia project={project} />
        <div className="stage-details">
          {details.map(([label, description]) => (
            <div className="stage-detail" key={label}>
              <h3>{label}</h3>
              <p>{description}</p>
            </div>
          ))}
        </div>
        <footer className="stage-briefing-footer">
          {project.accessNote && <p>{project.accessNote}</p>}
          {(project.repositoryUrl || project.websiteUrl) && (
            <div className="stage-links">
              {project.repositoryUrl && (
                <a className="arcade-button" href={project.repositoryUrl} target="_blank" rel="noreferrer">
                  <SiGithub aria-hidden="true" /> Repository <ArrowUpRight aria-hidden="true" />
                </a>
              )}
              {project.websiteUrl && (
                <a className="arcade-button" href={project.websiteUrl} target="_blank" rel="noreferrer">
                  <Globe2 aria-hidden="true" /> Live site <ArrowUpRight aria-hidden="true" />
                </a>
              )}
            </div>
          )}
          <StageStack stack={project.stack} />
        </footer>
      </div>
    </DialogContent>
  );
}
