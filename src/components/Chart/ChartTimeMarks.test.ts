import { describe, expect, it } from 'vitest';
import { countRows, findTimeMarks, placeTimeLabels, rangeEdges } from './ChartTimeMarks';

const bounds = { left: 40, right: 300 };

describe('findTimeMarks', () => {
  const values = ['Jan', 'Feb', 'Mar', 'Apr'];
  it('finds places by time and leaves out what is not in the data', () => {
    const marks = findTimeMarks(
      values,
      [
        { at: 'Mar', label: 'B' },
        { at: 'May', label: 'C' },
      ],
      [{ from: 'Feb', label: 'A', tone: 'danger' }],
    );
    expect(marks).toEqual([
      { label: 'A', tone: 'danger', from: 1, to: 3, open: true },
      { label: 'B', tone: 'neutral', from: 2 },
    ]);
  });
  it('takes the ends of a range in any order', () => {
    const [mark] = findTimeMarks(values, [], [{ from: 'Apr', to: 'Feb', label: 'A' }]);
    expect(mark).toMatchObject({ from: 1, to: 3, open: false });
  });
});

describe('rangeEdges', () => {
  const range = (from: number, to: number) => ({ label: 'A', tone: 'neutral', from, to }) as const;
  it('goes from point to point, and halfway to the neighbours for one point', () => {
    expect(rangeEdges(range(1, 2), 5, 40, 200)).toEqual([90, 140]);
    expect(rangeEdges(range(2, 2), 5, 40, 200)).toEqual([115, 165]);
    expect(rangeEdges(range(4, 4), 5, 40, 200)).toEqual([215, 240]);
    expect(rangeEdges(range(0, 0), 1, 40, 200)).toEqual([40, 240]);
  });
});

describe('placeTimeLabels', () => {
  it('puts a label after its line, and before it at the right edge', () => {
    const [a, b] = placeTimeLabels(
      [
        { text: 'Sale', x: 100 },
        { text: 'Outage', x: 290 },
      ],
      bounds,
    );
    expect(a).toMatchObject({ left: 104, row: 0, anchor: 'start' });
    expect(b).toMatchObject({ right: 286, row: 0, anchor: 'end' });
  });
  it('takes another row when labels would meet, without a line through a label', () => {
    for (const xs of [
      [100, 110, 120],
      [270, 280, 290],
    ]) {
      const items = xs.map((x) => ({ text: 'New version', x }));
      const labels = placeTimeLabels(items, bounds);
      expect(countRows(labels)).toBe(3);
      expect(labels.every(Boolean)).toBe(true);
      for (const [i, line] of labels.entries())
        for (const other of labels)
          if (line && other && other.row < line.row)
            expect(items[i].x < other.left || items[i].x > other.right).toBe(true);
    }
  });
  it('leaves out a label that has no room', () => {
    const labels = placeTimeLabels(
      Array.from({ length: 5 }, () => ({ text: 'A label as wide as this plot is', x: 60 })),
      bounds,
    );
    expect(labels.filter(Boolean)).toHaveLength(3);
  });
});
