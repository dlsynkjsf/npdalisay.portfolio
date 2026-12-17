import { expect, test } from 'vitest';
import { commandCenter, party } from '@/lib/portfolio-data';
import { AI_MARK_PATHS } from '@/src/shared/models/ai-marks';

test('four approved members in order', () => {
  expect(party).toEqual([
    {
      id: 'claude',
      name: 'Claude',
      via: 'Claude Code',
      role: 'Main coder',
      line: 'My main coding partner, building and refactoring in the terminal.',
    },
    {
      id: 'openai',
      name: 'ChatGPT',
      via: 'Codex',
      role: 'Researcher',
      line: 'Where I send research: digging through docs and comparing options.',
    },
    {
      id: 'copilot',
      name: 'GitHub Copilot',
      role: 'Backup',
      line: 'The backup when I want a second agent on the job.',
    },
    {
      id: 'gemini',
      name: 'Gemini',
      role: 'Everyday sidekick',
      line: 'Quick everyday questions and the small stuff.',
    },
  ]);
});

test('paseo is the command center', () => {
  expect(commandCenter).toEqual({
    id: 'paseo',
    name: 'Paseo',
    role: 'Command center',
    line: 'The agent orchestrator I run my coding agents from: one console for Claude Code, Codex, and Copilot.',
  });
});

test('every member id except paseo is an AiMarkId', () => {
  for (const { id } of party) {
    expect(Object.hasOwn(AI_MARK_PATHS, id)).toBe(true);
  }
});
