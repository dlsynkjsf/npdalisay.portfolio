export const BEST_SCORE_KEY = 'arcade-runner-best';

export function readBest(storage?: Pick<Storage, 'getItem'>): number {
  try {
    const value = storage?.getItem(BEST_SCORE_KEY);
    if (!value || !/^\d+$/.test(value)) return 0;
    const score = Number(value);
    return Number.isSafeInteger(score) ? score : 0;
  } catch {
    return 0;
  }
}

export function writeBest(
  storage: Pick<Storage, 'setItem'> | undefined,
  score: number,
): void {
  try {
    storage?.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // Private browsing or storage settings can prevent saving.
  }
}
