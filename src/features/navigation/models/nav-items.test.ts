import { expect, test } from 'vitest';
import { currentSectionId, isCurrentLink, navLinks } from './nav-items';

test('bar link order', () => {
  expect(navLinks.map(({ id, label }) => `${id}:${label}`)).toEqual([
    'about:About',
    'skills:Skills',
    'party:AI',
    'quests:Quests',
    'projects:Projects',
  ]);
});

test('education and experience light the Quests link', () => {
  expect(isCurrentLink('quests', ['education'])).toBe(true);
  expect(isCurrentLink('quests', ['experience', 'projects'])).toBe(true);
  expect(isCurrentLink('quests', ['projects'])).toBe(false);
  expect(isCurrentLink('about', ['about'])).toBe(true);
});

test('current section falls back to About', () => {
  expect(currentSectionId([])).toBe('about');
  expect(currentSectionId(['top'])).toBe('about');
  expect(currentSectionId(['quests', 'education'])).toBe('quests');
  expect(currentSectionId(['contact'])).toBe('contact');
});
