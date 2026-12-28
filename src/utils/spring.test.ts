import { spring } from 'motion/react';
import { expect, test } from 'vitest';
import { SPRING } from './spring';

test('is the spring of stiffness 450 and damping 30, one point every 20 ms', () => {
  const curve = spring({ keyframes: [0, 1], stiffness: 450, damping: 30 });
  const points = Array.from({ length: 21 }, (_, i) => curve.next(i * 20).value.toFixed(3));
  expect(SPRING).toBe(`linear(${points.join(',')})`);
});
