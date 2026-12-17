import { education, experience } from '@/lib/portfolio-data';
import { fragmentId } from '@/src/shared/models/fragment';

export type Region = 'missions' | 'guild' | 'academy';
export type RegionFilter = Region | 'all';

export type Quest = {
  id: string;
  region: Region;
  /** 1-based position inside its region, oldest first. */
  n: number;
  period: string;
  /** Role or program, in full. */
  title: string;
  /** Quest-log label; the full title when the data has no short form. */
  short: string;
  org: string;
  /** What the role involved; empty for school entries. */
  detail: string;
  /** Honors and standing, shown as chips; empty for work entries. */
  highlights: readonly string[];
  current: boolean;
};

export const REGIONS: readonly {
  id: Region;
  name: string;
  tab: string;
  kind: string;
  /** Field labels on the quest card. */
  titleLabel: string;
  orgLabel: string;
}[] = [
  {
    id: 'missions',
    name: 'MISSIONS',
    tab: 'MISSIONS',
    kind: 'WORK',
    titleLabel: 'POSITION',
    orgLabel: 'COMPANY',
  },
  {
    id: 'guild',
    name: 'GUILD HALL',
    tab: 'GUILD',
    kind: 'ORG WORK',
    titleLabel: 'POSITION',
    orgLabel: 'ORGANIZATION',
  },
  {
    id: 'academy',
    name: 'ACADEMY',
    tab: 'ACADEMY',
    kind: 'EDUCATION',
    titleLabel: 'PROGRAM',
    orgLabel: 'SCHOOL',
  },
];

export function isCurrentQuest(period: string): boolean {
  return /\bpresent\b/i.test(period);
}

/** Student-organization roles go to the Guild Hall; other experience is a Mission. */
export function isGuildWork(organization: string): boolean {
  return organization.includes('Computer Science Society');
}

/** Every quest in region order (Missions, Guild, Academy), each region oldest first. The data lists newest first. */
export function buildQuests(): Quest[] {
  const oldestFirst = [...experience].reverse();
  const work = oldestFirst.filter((x) => !isGuildWork(x.organization));
  const guild = oldestFirst.filter((x) => isGuildWork(x.organization));
  const school = [...education].reverse();
  return [
    ...work.map(
      (e, i): Quest => ({
        id: `m${i}`,
        region: 'missions',
        n: i + 1,
        period: e.period,
        title: e.role,
        short: e.role,
        org: e.organization,
        detail: e.detail,
        highlights: [],
        current: isCurrentQuest(e.period),
      }),
    ),
    ...guild.map(
      (e, i): Quest => ({
        id: `g${i}`,
        region: 'guild',
        n: i + 1,
        period: e.period,
        title: e.role,
        short: e.role,
        org: e.organization,
        detail: e.detail,
        highlights: [],
        current: isCurrentQuest(e.period),
      }),
    ),
    ...school.map(
      (e, i): Quest => ({
        id: `e${i}`,
        region: 'academy',
        n: i + 1,
        period: e.period,
        title: e.program,
        short: e.short,
        org: e.school,
        detail: '',
        highlights: e.highlights,
        current: isCurrentQuest(e.period),
      }),
    ),
  ];
}

/** The quest to open on: the newest mission. */
export function defaultQuestIndex(quests: readonly Quest[]): number {
  return quests.map((q) => q.region).lastIndexOf('missions');
}

/** Indexes into `quests` for one region's log, newest first. Map nodes keep their oldest-first numbers. */
export function logOrder(quests: readonly Quest[], region: Region): number[] {
  return quests
    .map((q, i) => ({ n: q.n, i, region: q.region }))
    .filter((q) => q.region === region)
    .sort((a, b) => b.n - a.n)
    .map((q) => q.i);
}

/** Picking a region filter keeps the selection if it is inside, else jumps to that region's newest quest. */
export function selectionForFilter(
  quests: readonly Quest[],
  selected: number,
  filter: RegionFilter,
): number {
  if (filter === 'all' || quests[selected]?.region === filter) return selected;
  return quests.map((q) => q.region).lastIndexOf(filter);
}

/**
 * Legacy deep links into the World Map. `#education` opens Academy. `#experience` covers both
 * Missions and Guild work, so it shows everything with a mission selected.
 */
export function deepLink(
  quests: readonly Quest[],
  selected: number,
  hash: string,
): { filter: RegionFilter; selected: number } | null {
  const id = fragmentId(hash);
  if (id === 'education')
    return {
      filter: 'academy',
      selected: selectionForFilter(quests, selected, 'academy'),
    };
  if (id === 'experience')
    return {
      filter: 'all',
      selected:
        quests[selected]?.region === 'academy'
          ? defaultQuestIndex(quests)
          : selected,
    };
  return null;
}

/** Map coordinates as fractions of the map box: region band, landmark, label plate and one node per quest. */
export type MapLayout = {
  band: [number, number, number, number];
  lm: [number, number];
  label: [number, number];
  nodes: [number, number][];
};
export const WIDE_MAP: Record<Region, MapLayout> = {
  missions: {
    band: [0.01, 0.02, 0.33, 0.98],
    lm: [0.17, 0.5],
    label: [0.03, 0.05],
    nodes: [
      [0.08, 0.84],
      [0.24, 0.72],
    ],
  },
  guild: {
    band: [0.34, 0.02, 0.66, 0.98],
    lm: [0.5, 0.52],
    label: [0.36, 0.05],
    nodes: [
      [0.4, 0.84],
      [0.5, 0.72],
      [0.6, 0.84],
    ],
  },
  academy: {
    band: [0.67, 0.02, 0.99, 0.98],
    lm: [0.83, 0.5],
    label: [0.69, 0.05],
    nodes: [
      [0.76, 0.84],
      [0.92, 0.72],
    ],
  },
};
export const TALL_MAP: Record<Region, MapLayout> = {
  missions: {
    band: [0.01, 0.01, 0.99, 0.325],
    lm: [0.17, 0.27],
    label: [0.03, 0.025],
    nodes: [
      [0.5, 0.25],
      [0.8, 0.14],
    ],
  },
  guild: {
    band: [0.01, 0.335, 0.99, 0.66],
    lm: [0.83, 0.62],
    label: [0.03, 0.36],
    nodes: [
      [0.15, 0.6],
      [0.4, 0.52],
      [0.62, 0.6],
    ],
  },
  academy: {
    band: [0.01, 0.67, 0.99, 0.99],
    lm: [0.17, 0.95],
    label: [0.03, 0.695],
    nodes: [
      [0.5, 0.93],
      [0.8, 0.82],
    ],
  },
};
