import { useEffect, useRef } from 'react';
import { projects, sectionTitles, type Project } from '@/lib/portfolio-data';
import { ArcadeWindow } from '@/src/shared/components/ArcadeWindow';
import { SectionBanner } from '@/src/shared/components/SectionBanner';
import { useElementListener } from '@/src/shared/hooks/useElementListener';
import { STAGE_SLOTS, projectAccess, stageLabel } from '../models/stage';
import { useStageSelectViewModel } from '../viewModels/useStageSelectViewModel';
import './projects.css';

function AccessChip({ project }: { project: Project }) {
  const access = projectAccess(project);
  return (
    <span className={`chip${access.kind === 'public' ? '' : ' lock'}`}>
      {access.label.toUpperCase()}
    </span>
  );
}

/** Wraps Tab inside the briefing so focus cycles its controls instead of stepping out to the browser UI. */
function trapTab(event: KeyboardEvent) {
  if (event.key !== 'Tab') return;
  const focusable = [
    ...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled])',
    ),
  ];
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/** Stage select: one featured project in the center, four more around it, a briefing for the details. */
export function StageSelectSection() {
  const {
    order,
    project,
    popping,
    cycle: cycleStage,
    feature,
    briefingOpen,
    openBriefing,
    closeBriefing,
  } = useStageSelectViewModel();
  const grid = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const refocus = useRef<'prev' | 'next' | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (briefingOpen && !el.open) {
      el.showModal();
      closeButton.current?.focus();
    }
    if (!briefingOpen && el.open) el.close();
  }, [briefingOpen]);

  function cycle(delta: number) {
    refocus.current = delta > 0 ? 'next' : 'prev';
    cycleStage(delta);
  }

  // The featured card remounts after a swap. Restore focus on the equivalent arrow.
  useEffect(() => {
    const arrow = refocus.current;
    if (!arrow) return;
    refocus.current = null;
    grid.current
      ?.querySelector<HTMLButtonElement>('.stage.f .stage-arrow.' + arrow)
      ?.focus();
  }, [project]);

  const onGridKey = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      cycle(event.key === 'ArrowRight' ? 1 : -1);
    }
  };
  useElementListener(grid, 'keydown', onGridKey);
  useElementListener(dialog, 'keydown', trapTab);
  // A click on the backdrop lands on the dialog element itself.
  useElementListener(dialog, 'click', (event) => {
    if (event.target === dialog.current) closeBriefing();
  });

  return (
    <section
      id="projects"
      data-zone="map"
      className="screen"
      aria-labelledby="projects-title"
    >
      <div className="screen-inner">
        <SectionBanner id="projects-title" {...sectionTitles.projects} />
        <p className="sr-only">
          Left and Right arrows change the featured stage.
        </p>
        <div className="stage-grid" ref={grid}>
          {projects.map((p, i) => {
            const slot = STAGE_SLOTS[order.indexOf(i)];
            const featured = slot === 'f';
            const className = `stage ${slot}${featured ? ' sel' : ''}${popping.includes(i) ? ' pop' : ''}`;
            const art = (
              <span className="stage-img">
                <img src={p.image} alt={`${p.title} project cover`} />
                <span className="stage-no">
                  <span className="stage-word">STAGE </span>
                  {p.number}
                </span>
                <span className="stage-cursor" aria-hidden="true">
                  ▶
                </span>
                {featured && (
                  <>
                    <button
                      type="button"
                      className="stage-arrow prev"
                      aria-label="Previous stage"
                      onClick={() => cycle(-1)}
                    >
                      ◀
                    </button>
                    <button
                      type="button"
                      className="stage-arrow next"
                      aria-label="Next stage"
                      onClick={() => cycle(1)}
                    >
                      ▶
                    </button>
                  </>
                )}
              </span>
            );
            const foot = (
              <span className="stage-foot">
                <b>{p.title}</b>
                <AccessChip project={p} />
              </span>
            );
            return featured ? (
              <div
                key={p.number}
                className={className}
                aria-current="true"
                data-boot-item
              >
                {art}
                {foot}
                <small className="stage-sub">{p.subtitle}</small>
                <button
                  type="button"
                  className="btn primary view"
                  aria-haspopup="dialog"
                  ref={opener}
                  onClick={openBriefing}
                >
                  ▶ View briefing
                </button>
              </div>
            ) : (
              <button
                key={p.number}
                type="button"
                className={className}
                data-boot-item
                aria-label={`Feature ${p.title}, stage ${p.number}`}
                onClick={() => {
                  refocus.current = 'next';
                  feature(i);
                }}
              >
                {art}
                {foot}
              </button>
            );
          })}
        </div>
      </div>
      <dialog
        ref={dialog}
        className="brief-dialog"
        aria-label={`Stage briefing: ${project.title}`}
        onClose={() => {
          closeBriefing();
          opener.current?.focus();
        }}
      >
        {briefingOpen && (
          <div className="modal-card">
            <ArcadeWindow
              title={`${stageLabel(project.number)} Briefing`}
              tone="ink"
              className="briefing"
              aside={
                <button
                  ref={closeButton}
                  type="button"
                  className="win-close"
                  onClick={closeBriefing}
                  aria-label="Close briefing"
                >
                  ×
                </button>
              }
            >
              <div className="brief-head">
                <h4>{project.title}</h4>
                <p>{project.subtitle}</p>
              </div>
              <div className="brief-grid">
                <div>
                  <span className="chip oxide">Challenge</span>
                  <p>{project.challenge}</p>
                </div>
                <div>
                  <span className="chip oxide">My role</span>
                  <p>{project.role}</p>
                </div>
                <div>
                  <span className="chip oxide">Approach</span>
                  <p>{project.approach}</p>
                </div>
                <div>
                  <span className="chip oxide">Outcome</span>
                  <p>{project.outcome}</p>
                </div>
              </div>
              <div className="brief-foot">
                <ul className="stack" aria-label="Stack">
                  {project.stack.map((s) => (
                    <li key={s} className="chip">
                      {s}
                    </li>
                  ))}
                </ul>
                <div className="brief-links">
                  {project.repositoryUrl && (
                    <a
                      className="btn"
                      href={project.repositoryUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Repository ↗
                    </a>
                  )}
                  {project.websiteUrl && (
                    <a
                      className="btn"
                      href={project.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Website ↗
                    </a>
                  )}
                  {project.accessNote && (
                    <span className="chip lock">{project.accessNote}</span>
                  )}
                </div>
              </div>
            </ArcadeWindow>
          </div>
        )}
      </dialog>
    </section>
  );
}
