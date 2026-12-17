import { expect, test } from 'vitest';
import { skillGroups } from '@/lib/portfolio-data';
import { skillIcons } from './skill-icons';

test('every listed skill has an icon', () => {
  const skills = skillGroups.flatMap((group) => group.skills);

  expect(Object.keys(skillIcons)).toEqual(expect.arrayContaining(skills));
});
