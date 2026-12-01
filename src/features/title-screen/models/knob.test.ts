import { expect, it } from 'vitest';
import { knobSquash } from './knob';

it('settles after 700 ms and stays settled with reduced motion', () => {
  expect(knobSquash(700, false)).toBe(1);
  for (let dt = 0; dt <= 1000; dt += 10) expect(knobSquash(dt, true)).toBe(1);
});

it('squashes visibly and stays within 16% of its resting height', () => {
  const samples = Array.from({ length: 701 }, (_, dt) => knobSquash(dt, false));
  expect(samples.every((value) => value >= 0.84 && value <= 1.16)).toBe(true);
  expect(samples.some((value) => value < 0.95)).toBe(true);
});
