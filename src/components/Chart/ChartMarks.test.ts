import { describe, expect, it } from 'vitest';
import { labelWidth } from './Chart';
import { findMinMax, placeLabel, placeReference } from './ChartMarks';
import { fitText } from './ChartTimeMarks';

const bounds = { left: 44, right: 300, top: 0, bottom: 200 };

describe('findMinMax', () => {
  it('takes the first of equal values and skips gaps', () => {
    const data = [{ a: null }, { a: 5 }, { a: 1 }, {}, { a: 1 }, { a: 5 }];
    expect(findMinMax(data, 'a')).toEqual({ min: { index: 2, value: 1 }, max: { index: 1, value: 5 } });
  });
  it('is empty without values', () => {
    expect(findMinMax([], 'a')).toBeUndefined();
    expect(findMinMax([{ b: 1 }], 'a')).toBeUndefined();
  });
});

describe('placeLabel', () => {
  it('stands over the point and moves in from the edges', () => {
    expect(placeLabel('91 000 ₽', 150, 100, 'above', bounds)).toMatchObject({ anchor: 'middle', bottom: 92 });
    expect(placeLabel('91 000 ₽', 298, 100, 'above', bounds)).toMatchObject({ anchor: 'end', right: 300 });
    expect(placeLabel('91 000 ₽', 44, 100, 'above', bounds)).toMatchObject({ anchor: 'start', left: 44 });
  });
  it('goes over a point that lies on the axis', () => {
    expect(placeLabel('0 ₽', 150, 198, 'below', bounds).bottom).toBeLessThan(198);
    expect(placeLabel('0 ₽', 150, 100, 'below', bounds).top).toBeGreaterThan(100);
  });
});

describe('placeReference', () => {
  const rising = [
    { x: 44, y: 190 },
    { x: 288, y: 20 },
  ];
  it('takes the side the line does not cross', () => {
    expect(placeReference('Budget', 50, bounds, [rising], [])).toMatchObject({ anchor: 'start', top: 32 });
    expect(placeReference('Budget', 150, bounds, [rising], []).anchor).toBe('end');
  });
  it('keeps clear of the other labels and of the edges', () => {
    const label = placeLabel('91 000 ₽', 290, 100, 'above', bounds);
    expect(placeReference('Budget', 95, bounds, [], [label]).anchor).toBe('start');
    expect(placeReference('Budget', 5, bounds, [], []).top).toBe(7);
  });
});

describe('fitText', () => {
  it('cuts what is wider than the plot', () => {
    expect(fitText('Budget', 100)).toBe('Budget');
    const cut = fitText('Budget for the whole family', 100);
    expect(cut).toMatch(/…$/);
    expect(labelWidth(cut)).toBeLessThanOrEqual(100);
  });
});
