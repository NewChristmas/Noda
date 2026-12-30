import { describe, expect, it } from 'vitest';
import { moveColumn, moveRange, orderColumns } from './columnOrder';

const cols = (...ids: string[]) => ids.map((id) => ({ id }));
const ids = (columns: { id: string }[]) => columns.map((c) => c.id).join('');

describe('orderColumns', () => {
  it('keeps the columns as they are without an order', () => {
    const columns = cols('a', 'b');
    expect(orderColumns(columns)).toBe(columns);
  });
  it('follows the order and skips unknown and repeated ids', () => {
    expect(ids(orderColumns(cols('a', 'b', 'c'), ['c', 'gone', 'a', 'c', 'b']))).toBe('cab');
  });
  it('puts a new column after its neighbour', () => {
    expect(ids(orderColumns(cols('a', 'b', 'c', 'd'), ['d', 'a', 'c']))).toBe('dabc');
    expect(ids(orderColumns(cols('new', 'a', 'b'), ['b', 'a']))).toBe('newba');
    expect(ids(orderColumns(cols('a', 'b'), []))).toBe('ab');
  });
});

describe('moveRange', () => {
  const on = { allowsReordering: true };
  it('stops at a column that keeps its place', () => {
    const columns = [{ id: 'a' }, { id: 'b', ...on }, { id: 'c', ...on }, { id: 'd' }, { id: 'e', ...on }];
    expect(moveRange(columns, 'a')).toBeUndefined();
    expect(moveRange(columns, 'c')).toEqual({ first: 1, last: 2 });
    // Alone between fixed columns: nowhere to go.
    expect(moveRange(columns, 'e')).toBeUndefined();
    expect(moveRange(columns, 'gone')).toBeUndefined();
  });
  it('keeps pinned columns among the pinned', () => {
    const pin = { pinned: 'start' as const, ...on };
    const columns = [
      { id: 'a', ...pin },
      { id: 'b', ...pin },
      { id: 'c', ...on },
      { id: 'd', ...on },
    ];
    expect(moveRange(columns, 'a')).toEqual({ first: 0, last: 1 });
    expect(moveRange(columns, 'd')).toEqual({ first: 2, last: 3 });
  });
});

it('moveColumn puts the column in its new place', () => {
  expect(moveColumn(cols('a', 'b', 'c', 'd'), 'a', 2)).toEqual(['b', 'c', 'a', 'd']);
  expect(moveColumn(cols('a', 'b', 'c', 'd'), 'd', 0)).toEqual(['d', 'a', 'b', 'c']);
});
