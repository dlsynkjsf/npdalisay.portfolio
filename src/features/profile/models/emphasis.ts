export const ABOUT_EMPHASIS = [
  'seamless digital experiences',
  'AI-assisted data engineering',
  'client-facing business systems',
  'Wuthering Waves',
  'Stray Kids and RIIZE',
] as const;

export type Segment = { text: string; strong: boolean };

export function splitEmphasis(
  paragraph: string,
  phrases: readonly string[],
): Segment[] {
  const emphasis = new Set(phrases.filter(Boolean));
  if (emphasis.size === 0)
    return paragraph ? [{ text: paragraph, strong: false }] : [];

  const alternatives = [...emphasis].map((phrase) =>
    phrase.replace(/[.*+?^{}$()|[\]\\]/g, '\\$&'),
  );
  const pattern = new RegExp('(' + alternatives.join('|') + ')', 'g');

  return paragraph
    .split(pattern)
    .filter(Boolean)
    .map((text) => ({ text, strong: emphasis.has(text) }));
}
