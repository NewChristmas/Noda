import { expect, test } from 'vitest';
import { smoothPath } from './smoothPath';

const ys = (d: string) =>
  d
    .match(/-?[\d.]+/g)!
    .map(Number)
    .filter((_, i) => i % 2);

test('goes through every point', () => {
  const d = smoothPath([
    [0, 10],
    [30, 40],
    [60, 20],
  ]);
  expect(d).toMatch(/^M0\.0 10\.0C.* 30\.0 40\.0C.* 60\.0 20\.0$/);
});

test('never goes past the points', () => {
  const y = ys(smoothPath([40, 38, 2, 1, 44, 43, 0].map((v, i) => [i * 10, v] as const)));
  expect(Math.min(...y)).toBeGreaterThanOrEqual(0);
  expect(Math.max(...y)).toBeLessThanOrEqual(44);
});

test('a flat line stays flat, and few points are fine', () => {
  expect(smoothPath([])).toBe('');
  expect(smoothPath([[5, 5]])).toBe('M5.0 5.0');
  expect(new Set(ys(smoothPath([0, 10, 20].map((x) => [x, 7] as const))))).toEqual(new Set([7]));
});
