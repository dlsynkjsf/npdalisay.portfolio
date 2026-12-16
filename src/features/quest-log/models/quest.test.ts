import { expect, test } from 'vitest';
import { experience } from '@/lib/portfolio-data';
import {
  REGIONS,
  TALL_MAP,
  WIDE_MAP,
  buildQuests,
  defaultQuestIndex,
  filterForHash,
  isCurrentQuest,
  selectionForFilter,
} from './quest';

test('present periods are current', () => {
  expect(isCurrentQuest('Sept 2026 — Present')).toBe(true);
  expect(isCurrentQuest('Aug 2026 — PRESENT')).toBe(true);
});

test('closed periods are not', () => {
  expect(isCurrentQuest('May — Aug 2026')).toBe(false);
  expect(isCurrentQuest('2023')).toBe(false);
  expect(isCurrentQuest('2026 presentation')).toBe(false);
});

test('matches the data', () => {
  expect(
    experience.filter(({ period }) => isCurrentQuest(period)),
  ).toHaveLength(1);
});

test('regions run Missions, Guild, Academy and every quest lands in one', () => {
  const quests = buildQuests();
  expect(REGIONS.map(({ id }) => id)).toEqual(['missions', 'guild', 'academy']);
  expect(quests.map(({ region }) => region)).toEqual(
    quests
      .map(({ region }) => region)
      .sort(
        (a, b) =>
          REGIONS.findIndex(({ id }) => id === a) -
          REGIONS.findIndex(({ id }) => id === b),
      ),
  );
  expect(quests).toHaveLength(experience.length + 2);
});

test('both map layouts have a node for every quest', () => {
  const quests = buildQuests();
  for (const { id } of REGIONS) {
    const count = quests.filter(({ region }) => region === id).length;
    expect(WIDE_MAP[id].nodes).toHaveLength(count);
    expect(TALL_MAP[id].nodes).toHaveLength(count);
  }
});

test('opens on the newest mission and filters move the selection into the region', () => {
  const quests = buildQuests();
  const start = defaultQuestIndex(quests);
  expect(quests[start].title).toBe('Full-Stack Developer Intern');
  expect(selectionForFilter(quests, start, 'all')).toBe(start);
  expect(selectionForFilter(quests, start, 'missions')).toBe(start);
  expect(quests[selectionForFilter(quests, start, 'academy')].region).toBe(
    'academy',
  );
});

test('legacy deep links open their region', () => {
  expect(filterForHash('#education')).toBe('academy');
  expect(filterForHash('#experience')).toBe('missions');
  expect(filterForHash('#%65ducation')).toBe('academy');
  expect(filterForHash('#bad%')).toBeNull();
  expect(filterForHash('#quests')).toBeNull();
  expect(filterForHash('')).toBeNull();
});
