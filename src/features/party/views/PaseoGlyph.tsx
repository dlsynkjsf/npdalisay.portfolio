import { PixelSprite } from '@/src/shared/components/PixelSprite';
import { PAL } from '@/src/shared/models/pixel';

const rows = [
  '................',
  '..iiiiiiiiiiii..',
  '.ihhhhhhhhhhhhi.',
  '.ifssssssssssfi.',
  '.ifsggsssssssfi.',
  '.ifssggssssssfi.',
  '.ifsggssggggsfi.',
  '.ifssssssssssfi.',
  '.ifssssssssssfi.',
  '.iffffffffkfkki.',
  '..iiiiiiiiiiii..',
  '..ihhhhhhhhhhi..',
  '.ifififififirfi.',
  'iffffffffffffffi',
  'iiikkkkkkkkkiiii',
  '...iiiiiiiiii...',
] as const;

const palette = {
  i: PAL.ink,
  h: PAL.raised,
  f: PAL.pdeep,
  s: PAL.bgdeep,
  g: PAL.raised,
  k: PAL.bgd,
  r: PAL.ox,
};

export function PaseoGlyph() {
  return <PixelSprite rows={rows} palette={palette} scale={4} />;
}
