import type { Project } from '@/lib/portfolio-data';

export type StageAccess = {
  kind: 'public' | 'private' | 'nda';
  label: 'Public' | 'Private' | 'NDA';
};

export function stageLabel(number: string): string {
  return `Stage ${number}`;
}

export function projectAccess(project: Pick<Project, 'repositoryUrl' | 'status'>): StageAccess {
  if (project.repositoryUrl) return { kind: 'public', label: 'Public' };
  if (project.status === 'NDA') return { kind: 'nda', label: 'NDA' };
  return { kind: 'private', label: 'Private' };
}
