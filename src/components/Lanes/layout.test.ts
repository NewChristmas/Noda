import { expect, test } from 'vitest';
import { handoffPath, intoRows, placeItems } from './layout';

test('work at the same time goes into rows, the rest stays in one', () => {
  expect(intoRows([])).toEqual({ rows: [], count: 1 });
  const items = [
    { start: 0, end: 5 },
    { start: 5, end: 9 },
    { start: 6, end: 20 },
    { start: 9, end: 12 },
  ];
  expect(intoRows(items)).toEqual({ rows: [0, 0, 1, 0], count: 2 });
});

test('the line goes down from the end of one item to the start of the next', () => {
  const from = { left: 0, right: 100, top: 0, bottom: 32 };
  expect(handoffPath(from, { left: 140, right: 200, top: 60, bottom: 92 })).toBe('M90 32V70Q90 76 96 76H140');
  // The next one starts earlier: the line leaves at that moment.
  expect(handoffPath(from, { left: 50, right: 200, top: 60, bottom: 92 })).toBe('M40 32V70Q40 76 46 76H50');
});

test('items that start together are joined around the start', () => {
  const from = { left: 20, right: 100, top: 0, bottom: 32 };
  expect(handoffPath(from, { left: 20, right: 200, top: 60, bottom: 92 })).toBe(
    'M20 16H16Q10 16 10 22V70Q10 76 16 76H20',
  );
});

test('in one row the line is straight, and absent without a gap', () => {
  const from = { left: 0, right: 100, top: 0, bottom: 32 };
  expect(handoffPath(from, { left: 140, right: 200, top: 0, bottom: 32 })).toBe('M100 16H140');
  expect(handoffPath(from, { left: 100, right: 200, top: 0, bottom: 32 })).toBe('');
});

test('what is left out is filled in by the time', () => {
  const lane = (start: number, end?: number) => ({ id: 'a', name: 'A', items: [{ id: 'i', label: 'I', start, end }] });
  const of = (start: number, end?: number) => placeItems(lane(start, end), 10).items[0];
  expect(of(2, 5)).toMatchObject({ end: 5, isOpen: false, status: 'complete' });
  expect(of(2)).toMatchObject({ end: 10, isOpen: true, status: 'running' });
  expect(of(20)).toMatchObject({ end: 20, isOpen: false, status: 'planned' });
  expect(of(5, 2)).toMatchObject({ start: 5, end: 5 });
});
