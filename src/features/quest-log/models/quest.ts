export function isCurrentQuest(period: string): boolean {
  return /\bpresent\b/i.test(period);
}
