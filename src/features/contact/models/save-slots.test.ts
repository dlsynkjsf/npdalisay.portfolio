import { expect, test } from 'vitest';
import { SAVE_SLOTS, profileHandle } from './save-slots';

test('profile handles', () => {
  expect(profileHandle('https://www.linkedin.com/in/npdalisay/')).toBe(
    'in/npdalisay',
  );
  expect(profileHandle('https://github.com/dlsynkjsf')).toBe('dlsynkjsf');
});

test('four numbered slots', () => {
  expect(SAVE_SLOTS.map(({ n, label }) => `${n}:${label}`)).toEqual([
    '1:Email',
    '2:LinkedIn',
    '3:GitHub',
    '4:Résumé',
  ]);
});
