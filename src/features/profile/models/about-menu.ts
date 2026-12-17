import { aboutCopy, heroCopy } from '@/lib/portfolio-data';

/** Push pin for the panel's pin toggle (9 × 11, painted in one colour). */
export const PIN_ICON = [
  '.OOOOOOO.',
  '..OOOOO..',
  '..OOOOO..',
  '..OOOOO..',
  '.OOOOOOO.',
  'OOOOOOOOO',
  '....O....',
  '....O....',
  '....O....',
  '....O....',
  '....O....',
];

/** 1-bit menu icons, painted in ink. */
export const MENU_ICONS = {
  id: [
    'OOOOOOOOOOO',
    'O.........O',
    'O.OO.OOOO.O',
    'O.OO......O',
    'O....OOOO.O',
    'O.OOOO....O',
    'O.........O',
    'OOOOOOOOOOO',
  ],
  book: [
    'OOOO...OOOO',
    'O..OO.OO..O',
    'O..OO.OO..O',
    'O.OOO.OOO.O',
    'O..OO.OO..O',
    'O..OO.OO..O',
    'OOOOOOOOOOO',
  ],
  star: [
    '....O....',
    '....O....',
    '...OOO...',
    'OOOOOOOOO',
    '.OOOOOOO.',
    '..OOOOO..',
    '.OOO.OOO.',
    '.OO...OO.',
  ],
  mail: [
    'OOOOOOOOOOO',
    'OO.......OO',
    'O.O.....O.O',
    'O..O...O..O',
    'O...OOO...O',
    'O.........O',
    'OOOOOOOOOOO',
  ],
  doc: [
    'OOOOOOO..',
    'O.....OO.',
    'O.OOO.O.O',
    'O.....OOO',
    'O.OOOOO.O',
    'O.......O',
    'O.OOOOO.O',
    'O.......O',
    'O.OOO...O',
    'O.......O',
    'OOOOOOOOO',
  ],
  signal: [
    '.......OO',
    '.......OO',
    '....OO.OO',
    '....OO.OO',
    '.OO.OO.OO',
    '.OO.OO.OO',
    '.OO.OO.OO',
    'OOOOOOOOO',
  ],
} as const satisfies Record<string, readonly string[]>;

/** Menu slabs in DOM order (left and right columns interleave so Tab reads row by row). */
export const MENU_ITEMS = [
  { id: 'profile', label: 'Profile', icon: 'id', slot: 'l1' },
  { id: 'email', label: 'Email', icon: 'mail', slot: 'r1' },
  { id: 'story', label: 'Story', icon: 'book', slot: 'l2' },
  { id: 'resume', label: 'Résumé', icon: 'doc', slot: 'r2' },
  { id: 'motto', label: 'Motto', icon: 'star', slot: 'l3' },
  { id: 'status', label: 'Status', icon: 'signal', slot: 'r3' },
] as const;

export type MenuId = (typeof MENU_ITEMS)[number]['id'];

/** The menu entry highlighted in oxide red. */
export const HIGHLIGHT_ID: MenuId = 'profile';

/** Story pages: the hero lede first, then the about paragraphs. */
export const STORY_PAGES: readonly string[] = [
  heroCopy.ledeBefore + heroCopy.ledeStrong + heroCopy.ledeAfter,
  ...aboutCopy,
];
