import type { Project } from '@/lib/portfolio-data';

export type StageAccess = {
  kind: 'public' | 'private' | 'nda';
  label: 'Public' | 'Private' | 'NDA';
};

export function stageLabel(number: string): string {
  return `Stage ${number}`;
}

export function projectAccess(
  project: Pick<Project, 'repositoryUrl' | 'status'>,
): StageAccess {
  if (project.repositoryUrl) return { kind: 'public', label: 'Public' };
  if (project.status === 'NDA') return { kind: 'nda', label: 'NDA' };
  return { kind: 'private', label: 'Private' };
}

/** Card slots in layout order; slot 0 ('f') is the featured center stage. */
export const STAGE_SLOTS = ['f', 'a', 'b', 'c', 'd'] as const;

/** Swaps a project into the featured slot; the old feature takes its place. `order[slot]` is a project index. */
export function featureStage(
  order: readonly number[],
  project: number,
): number[] {
  const next = [...order];
  const at = next.indexOf(project);
  if (at <= 0) return next;
  next[at] = next[0];
  next[0] = project;
  return next;
}
