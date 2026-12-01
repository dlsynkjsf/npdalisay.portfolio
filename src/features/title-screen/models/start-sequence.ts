export type StartSteps = {
  playCue(): void;
  cover(): Promise<void>;
  jumpTo(): void;
  focusTarget(): void;
  reveal(): Promise<void>;
};

export async function runStartSequence(
  steps: StartSteps,
  reducedMotion: boolean,
): Promise<void> {
  steps.playCue();
  if (!reducedMotion) await steps.cover();
  try {
    steps.jumpTo();
    steps.focusTarget();
  } finally {
    if (!reducedMotion) await steps.reveal();
  }
}

export function createStartController() {
  let pending: Promise<void> | null = null;
  return {
    get running() {
      return pending !== null;
    },
    start(steps: StartSteps, reduced: boolean): Promise<void> {
      pending ??= Promise.resolve()
        .then(() => runStartSequence(steps, reduced))
        .finally(() => {
          pending = null;
        });
      return pending;
    },
  };
}
