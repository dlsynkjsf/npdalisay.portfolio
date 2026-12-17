import { describe, expect, it, vi } from 'vitest';
import {
  createStartController,
  runStartSequence,
  type StartSteps,
} from './start-sequence';

function recordedSteps() {
  const calls: string[] = [];
  const steps: StartSteps = {
    playCue: () => {
      calls.push('playCue');
    },
    cover: async () => {
      calls.push('cover');
    },
    jumpTo: () => {
      calls.push('jumpTo');
    },
    focusTarget: () => {
      calls.push('focusTarget');
    },
    reveal: async () => {
      calls.push('reveal');
    },
  };
  return { calls, steps };
}

describe('runStartSequence', () => {
  it('runs the full sequence in order', async () => {
    const { calls, steps } = recordedSteps();
    await runStartSequence(steps, false);
    expect(calls).toEqual([
      'playCue',
      'cover',
      'jumpTo',
      'focusTarget',
      'reveal',
    ]);
  });

  it('reduced motion skips the wipe', async () => {
    const { calls, steps } = recordedSteps();
    await runStartSequence(steps, true);
    expect(calls).toEqual(['playCue', 'jumpTo', 'focusTarget']);
  });
});

describe('createStartController', () => {
  it('ignores a second start while running', async () => {
    const { steps } = recordedSteps();
    const cover = vi.fn(() => steps.cover());
    const controller = createStartController();
    const first = controller.start({ ...steps, cover }, false);
    expect(controller.running).toBe(true);
    expect(controller.start({ ...steps, cover }, false)).toBe(first);
    await first;
    expect(cover).toHaveBeenCalledTimes(1);
    expect(controller.running).toBe(false);
  });

  it('recovers if a step throws', async () => {
    const { steps } = recordedSteps();
    const controller = createStartController();
    const error = new Error('Start failed');
    const playCue = () => {
      throw error;
    };
    await expect(controller.start({ ...steps, playCue }, false)).rejects.toBe(
      error,
    );
    expect(controller.running).toBe(false);
    await expect(controller.start(steps, true)).resolves.toBeUndefined();
  });
});
