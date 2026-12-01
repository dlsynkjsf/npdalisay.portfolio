export const WIPE_COLS = 16;
export const WIPE_ROWS = 10;
export const WIPE_COVER_MS = 300;
export const WIPE_REVEAL_MS = 300;

export function wipeOrder(cells: number, random = Math.random): number[] {
  const order = Array.from({ length: cells }, (_, index) => index);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
