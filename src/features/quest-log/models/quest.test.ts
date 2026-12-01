import { expect, test } from 'vitest';
import { experience } from '@/lib/portfolio-data';
import { isCurrentQuest } from './quest';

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
  expect(experience.filter(({ period }) => isCurrentQuest(period))).toHaveLength(2);
});
