import { expect, test } from 'vitest';
import { rowsInView, rowTops } from './rowsInView';

const tops = rowTops(Array(1000).fill(50));
const nothing = { start: 0, end: 0 };

test('each row starts where the one before it stops', () => {
  expect([...rowTops([10, 20, 30])]).toEqual([0, 10, 30, 60]);
});

test('takes the rows in view and some to spare on both sides', () => {
  // 300 px to spare: rows at 9700 to 10900.
  expect(rowsInView(tops, 10_000, 10_600, nothing)).toEqual({ start: 194, end: 219 });
  expect(rowsInView(tops, 0, 600, nothing)).toEqual({ start: 0, end: 19 });
  expect(rowsInView(tops, 49_400, 50_000, nothing)).toEqual({ start: 982, end: 1000 });
});

test('keeps the rows for a short scroll', () => {
  const now = rowsInView(tops, 10_000, 10_600, nothing);
  expect(rowsInView(tops, 10_100, 10_700, now)).toBe(now);
  expect(rowsInView(tops, 10_200, 10_800, now)).not.toBe(now);
});

test('drops rows that are far too many', () => {
  expect(rowsInView(tops, 0, 600, { start: 0, end: 900 })).toEqual({ start: 0, end: 19 });
});

test('a list that is out of view keeps the rows closest to it', () => {
  expect(rowsInView(tops, -5000, -4400, nothing)).toEqual({ start: 0, end: 1 });
  expect(rowsInView(tops, 60_000, 60_600, nothing)).toEqual({ start: 999, end: 1000 });
});
