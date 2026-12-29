import { spring } from 'motion/react';
import { expect, test } from 'vitest';
import { SLIDE } from './SlidingMark';

test('is a spring with a bounce of 0.12, 21 points over 350 ms', () => {
  const curve = spring({ keyframes: [0, 1], bounce: 0.12, duration: 350 });
  const points = Array.from({ length: 21 }, (_, i) => curve.next(i * 17.5).value.toFixed(3));
  expect(SLIDE).toBe(`linear(${points.join(',')})`);
});
