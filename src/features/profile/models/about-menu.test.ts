import { expect, test } from 'vitest';
import { aboutCopy } from '@/lib/portfolio-data';
import { MENU_ICONS, MENU_ITEMS, STORY_PAGES } from './about-menu';

test('six slabs, one per slot, each with an icon', () => {
  expect(MENU_ITEMS.map(({ slot }) => slot).sort()).toEqual([
    'l1',
    'l2',
    'l3',
    'r1',
    'r2',
    'r3',
  ]);
  for (const { icon } of MENU_ITEMS) expect(MENU_ICONS[icon]).toBeDefined();
});

test('icons are rectangular', () => {
  for (const rows of Object.values(MENU_ICONS))
    expect(new Set(rows.map((r) => r.length)).size).toBe(1);
});

test('story opens with the lede and keeps every about paragraph', () => {
  expect(STORY_PAGES[0]).toMatch(/^I'm a full-stack developer/);
  expect(STORY_PAGES.slice(1)).toEqual(aboutCopy);
});
