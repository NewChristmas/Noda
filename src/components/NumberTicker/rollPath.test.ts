import { expect, test } from 'vitest';
import { ROWS, rollPath } from './rollPath';

test('a growing number rolls up, through 9 → 0 when needed', () => {
  expect(rollPath(2, 7, true)).toEqual([2, 7]);
  expect(rollPath(9, 0, true)).toEqual([9, 10]);
  expect(rollPath(7, 2, true)).toEqual([7, 12]);
});

test('a shrinking number rolls down, through 0 → 9 when needed', () => {
  expect(rollPath(7, 2, false)).toEqual([7, 2]);
  expect(rollPath(0, 9, false)).toEqual([10, 9]);
  expect(rollPath(2, 7, false)).toEqual([12, 7]);
});

test('the same digit stays where it is', () => {
  expect(rollPath(4, 4, true)).toEqual([4, 4]);
  expect(rollPath(4, 4, false)).toEqual([4, 4]);
});

test('an interrupted roll continues from where it is and stays on the strip', () => {
  expect(rollPath(12.5, 1, true)).toEqual([2.5, 11]);
  for (const from of [0, 3.4, 9.9, 13.2, 19])
    for (let digit = 0; digit < 10; digit++)
      for (const up of [true, false])
        for (const row of rollPath(from, digit, up)) {
          expect(row).toBeGreaterThanOrEqual(0);
          expect(row).toBeLessThanOrEqual(ROWS - 1);
        }
});
