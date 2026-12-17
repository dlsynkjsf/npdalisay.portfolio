import type { SectionId } from '@/src/shared/models/sections';

export type NavItem = { id: SectionId; label: string };

export const navLinks: readonly NavItem[] = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'party', label: 'AI' },
  { id: 'quests', label: 'Quests' },
  { id: 'projects', label: 'Projects' },
];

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

/** Education and Experience live inside Quests, so either one lights the Quests link. */
export function isCurrentLink(
  id: SectionId,
  active: readonly string[],
): boolean {
  if (id === 'quests')
    return active.some(
      (a) => a === 'quests' || a === 'education' || a === 'experience',
    );
  return active.includes(id);
}

/** The content section the visitor is reading, for handing focus back to the page. */
export function currentSectionId(active: readonly string[]): SectionId {
  if (isCurrentLink('contact', active)) return 'contact';
  return navLinks.find(({ id }) => isCurrentLink(id, active))?.id ?? 'about';
}
