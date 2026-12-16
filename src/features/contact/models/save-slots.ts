import { personal } from '@/lib/portfolio-data';

export type SaveSlot = {
  n: number;
  label: string;
  value: string;
  href: string;
  kind: 'mail' | 'external' | 'download';
};

/** The last path segment of a profile URL, e.g. "in/npdalisay" for LinkedIn or the GitHub username. */
export function profileHandle(url: string): string {
  const parts = new URL(url).pathname.split('/').filter(Boolean);
  return parts[0] === 'in'
    ? parts.slice(0, 2).join('/')
    : (parts.at(-1) ?? url);
}

export const SAVE_SLOTS: readonly SaveSlot[] = [
  {
    n: 1,
    label: 'Email',
    value: personal.email,
    href: `mailto:${personal.email}`,
    kind: 'mail',
  },
  {
    n: 2,
    label: 'LinkedIn',
    value: profileHandle(personal.linkedin),
    href: personal.linkedin,
    kind: 'external',
  },
  {
    n: 3,
    label: 'GitHub',
    value: profileHandle(personal.github),
    href: personal.github,
    kind: 'external',
  },
  {
    n: 4,
    label: 'Résumé',
    value: 'PDF download',
    href: personal.resume,
    kind: 'download',
  },
];
