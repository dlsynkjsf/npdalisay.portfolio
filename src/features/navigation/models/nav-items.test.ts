import { expect, test } from 'vitest';
import { currentDockId, dockItems, hudLinks } from './nav-items';

test('hud link order', () => {
  expect(hudLinks).toEqual([
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'party', label: 'AI' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
  ]);
});

test('dock has seven targets including AI', () => {
  expect(dockItems).toEqual([
    { id: 'top', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'party', label: 'AI' },
    { id: 'experience', label: 'Quests' },
    { id: 'projects', label: 'Projects' },
    { id: 'contact', label: 'Contact' },
  ]);
});

test('currentDockId mapping', () => {
  expect(currentDockId([])).toBe('top');
  expect(currentDockId(['experience', 'projects'])).toBe('projects');
  expect(currentDockId(['quests', 'education'])).toBe('experience');
});
