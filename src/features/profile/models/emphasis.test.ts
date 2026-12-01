import { expect, test } from 'vitest';
import { aboutCopy } from '@/lib/portfolio-data';
import { ABOUT_EMPHASIS, splitEmphasis } from './emphasis';

test('marks a phrase', () => {
  expect(
    splitEmphasis('I build seamless digital experiences daily', ABOUT_EMPHASIS),
  ).toEqual([
    { text: 'I build ', strong: false },
    { text: 'seamless digital experiences', strong: true },
    { text: ' daily', strong: false },
  ]);
});

test('no phrases yields one plain segment', () => {
  expect(splitEmphasis('Plain copy.', [])).toEqual([
    { text: 'Plain copy.', strong: false },
  ]);
});

test('escapes regex characters', () => {
  expect(splitEmphasis('Use C++ (fast) here.', ['C++ (fast)'])).toEqual([
    { text: 'Use ', strong: false },
    { text: 'C++ (fast)', strong: true },
    { text: ' here.', strong: false },
  ]);
});

test('no empty segments', () => {
  expect(splitEmphasis('AB', ['', 'A', 'B'])).toEqual([
    { text: 'A', strong: true },
    { text: 'B', strong: true },
  ]);
  expect(splitEmphasis('', ['A'])).toEqual([]);
});

test('every real about paragraph round-trips', () => {
  for (const paragraph of aboutCopy) {
    const segments = splitEmphasis(paragraph, ABOUT_EMPHASIS);
    expect(segments.map(({ text }) => text).join('')).toBe(paragraph);
    expect(
      segments.filter(({ strong }) => strong).map(({ text }) => text),
    ).toEqual(ABOUT_EMPHASIS.filter((text) => paragraph.includes(text)));
  }
});
