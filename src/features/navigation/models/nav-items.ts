import type { SectionId } from '@/src/shared/models/sections';

export type NavItem = { id: SectionId; label: string };

export const hudLinks: readonly NavItem[] = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'party', label: 'AI' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
];

export const dockItems = [
  { id: 'top', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'party', label: 'AI' },
  { id: 'experience', label: 'Quests' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
] as const satisfies readonly NavItem[];

export const trackedSectionIds = [
  'top',
  'about',
  'skills',
  'party',
  'quests',
  'education',
  'experience',
  'projects',
  'contact',
] as const satisfies readonly SectionId[];

export function currentDockId(active: readonly string[]): SectionId {
  for (let index = active.length - 1; index >= 0; index--) {
    const id = active[index];
    if (id === 'education' || id === 'quests') return 'experience';

    const item = dockItems.find((item) => item.id === id);
    if (item) return item.id;
  }
  return 'top';
}
