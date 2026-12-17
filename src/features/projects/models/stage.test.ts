import { expect, test } from 'vitest';
import { projects } from '@/lib/portfolio-data';
import { projectAccess, stageLabel } from './stage';

test('stage labels', () => {
  expect(stageLabel('01')).toBe('Stage 01');
  expect(stageLabel('05')).toBe('Stage 05');
});

test('public', () => {
  expect(projectAccess({ status: 'Public' })).toEqual({
    kind: 'public',
    label: 'Public',
  });
});

test('nda', () => {
  expect(projectAccess({ status: 'NDA' })).toEqual({
    kind: 'nda',
    label: 'NDA',
  });
});

test('private', () => {
  expect(projectAccess({ status: 'Private' })).toEqual({
    kind: 'private',
    label: 'Private',
  });
});

test('public projects link a repository', () => {
  for (const project of projects)
    if (project.status === 'Public') expect(project.repositoryUrl).toBeTruthy();
});

test('matches the data', () => {
  expect(
    Object.fromEntries(
      projects.map((project) => [project.title, projectAccess(project).kind]),
    ),
  ).toEqual({
    SeePAT: 'public',
    MaridOne: 'nda',
    ShopZada: 'public',
    TermGuessr: 'public',
    BoneAppetite: 'public',
  });
});

import { featureStage } from './stage';

test('featuring a stage swaps it with the center', () => {
  expect(featureStage([0, 1, 2, 3, 4], 3)).toEqual([3, 1, 2, 0, 4]);
  expect(featureStage([3, 1, 2, 0, 4], 3)).toEqual([3, 1, 2, 0, 4]);
});
