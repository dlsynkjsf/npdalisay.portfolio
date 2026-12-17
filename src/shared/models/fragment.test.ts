import { expect, test } from 'vitest';
import { fragmentId } from './fragment';

test('decodes the fragment into an element id', () => {
  expect(fragmentId('#education')).toBe('education');
  expect(fragmentId('#%65ducation')).toBe('education');
  expect(fragmentId('')).toBe('');
  expect(fragmentId('#')).toBe('');
});

test('malformed escapes yield no id instead of throwing', () => {
  expect(fragmentId('#bad%')).toBe('');
  expect(fragmentId('#%E0%A4')).toBe('');
});
