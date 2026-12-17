import { expect, test } from 'vitest';
import { experience } from '@/lib/portfolio-data';
import {
  REGIONS,
  TALL_MAP,
  WIDE_MAP,
  buildQuests,
  defaultQuestIndex,
  deepLink,
  isCurrentQuest,
  logOrder,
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

test('legacy deep links: education opens Academy, experience shows missions and guild work', () => {
  const quests = buildQuests();
  const start = defaultQuestIndex(quests);
  const education = deepLink(quests, start, '#education')!;
  expect(education.filter).toBe('academy');
  expect(quests[education.selected].region).toBe('academy');
  expect(deepLink(quests, start, '#%65ducation')?.filter).toBe('academy');

  expect(deepLink(quests, start, '#experience')).toEqual({
    filter: 'all',
    selected: start,
  });
  // Arriving from an Academy quest moves the selection back to the newest mission.
  expect(deepLink(quests, education.selected, '#experience')?.selected).toBe(
    start,
  );

  expect(deepLink(quests, start, '#bad%')).toBeNull();
  expect(deepLink(quests, start, '#quests')).toBeNull();
  expect(deepLink(quests, start, '')).toBeNull();
});

test('academy quests use short log labels and keep honors as separate highlights', () => {
  const academy = buildQuests().filter(({ region }) => region === 'academy');
  expect(academy.map(({ short }) => short)).toEqual([
    'STEM Track',
    'BS Computer Science',
  ]);
  expect(academy[1].highlights).toContain('DOST Merit Scholar');
  for (const quest of buildQuests())
    expect(
      `${quest.org} ${quest.detail} ${quest.highlights.join(' ')}`,
    ).not.toMatch(/[·•]/);
});

test('the log lists each region newest first', () => {
  const quests = buildQuests();
  for (const { id } of REGIONS) {
    const order = logOrder(quests, id);
    expect(order.map((i) => quests[i].region)).toEqual(order.map(() => id));
    const numbers = order.map((i) => quests[i].n);
    expect(numbers).toEqual([...numbers].sort((a, b) => b - a));
  }
  expect(quests[logOrder(quests, 'missions')[0]].title).toBe(
    'Full-Stack Developer Intern',
  );
  expect(quests[logOrder(quests, 'academy')[0]].short).toBe(
    'BS Computer Science',
  );
});
