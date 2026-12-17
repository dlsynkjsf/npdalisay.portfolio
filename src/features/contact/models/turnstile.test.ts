import { expect, test } from 'vitest';
import { resolveSiteKey } from './turnstile';

test('configured site key wins in development and production', () => {
  expect(resolveSiteKey('configured-key', true)).toBe('configured-key');
  expect(resolveSiteKey('configured-key', false)).toBe('configured-key');
});

test('development falls back to the test site key', () => {
  expect(resolveSiteKey(undefined, true)).toBe('1x00000000000000000000AA');
  expect(resolveSiteKey('', true)).toBe('1x00000000000000000000AA');
});

test('production without a key returns an empty string', () => {
  expect(resolveSiteKey(undefined, false)).toBe('');
  expect(resolveSiteKey('', false)).toBe('');
});
