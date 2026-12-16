import { expect, test } from 'vitest';
import { MEMBERS, PASEO_TILE, slotLabel, toolName } from './party-members';

test('five members, Paseo last', () => {
  expect(MEMBERS.map(({ id }) => id)).toEqual([
    'claude',
    'openai',
    'copilot',
    'gemini',
    'paseo',
  ]);
});

test('summary card labels', () => {
  expect(slotLabel(0)).toBe('No.01');
  expect(toolName(MEMBERS[0])).toBe('Claude Code');
  expect(toolName(MEMBERS[3])).toBe('Gemini');
});

test('Paseo tile is 16 x 16', () => {
  expect(PASEO_TILE).toHaveLength(16);
  expect(PASEO_TILE.every((row) => row.length === 16)).toBe(true);
});
