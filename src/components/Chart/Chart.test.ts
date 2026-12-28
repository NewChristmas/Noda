import { describe, expect, it } from 'vitest';
import { fitRadius } from '../RadarChart/RadarChart';
import { fitBarSize, fitLabels, valueAxisWidth } from './Chart';

const compact = (v: number) => new Intl.NumberFormat('en', { notation: 'compact' }).format(v);

describe('valueAxisWidth', () => {
  it('fits the last tick, which can have a digit more than the data: 88 thousand, axis up to 100', () => {
    const ru = (v: number) => new Intl.NumberFormat('ru', { notation: 'compact' }).format(v);
    expect(valueAxisWidth([{ a: 88000 }], ['a'], ru)).toBe(valueAxisWidth([{ a: 100000 }], ['a'], ru));
  });
  it('stays 40 px for short labels', () => {
    expect(valueAxisWidth([{ a: 88000, b: 42 }], ['a', 'b'], compact)).toBe(40);
    expect(valueAxisWidth([], ['a'], compact)).toBe(40);
  });
  it('makes room for the minus of a large negative number', () => {
    expect(valueAxisWidth([{ a: 1e9 }, { a: -3.45e8 }], ['a'], compact)).toBeGreaterThan(40);
  });
  it('adds up stacked series', () => {
    const plain = (v: number) => String(Math.round(v));
    const data = [{ a: 60000, b: 60000 }];
    expect(valueAxisWidth(data, ['a', 'b'], plain, true)).toBeGreaterThan(valueAxisWidth(data, ['a', 'b'], plain));
  });
});

describe('fitBarSize', () => {
  it('keeps the full width while there is room', () => {
    expect(fitBarSize(428, 12, 2, 10)).toBe(10);
    expect(fitBarSize(428, 12, 1, 20)).toBe(20);
  });
  it('leaves space between the categories on a phone', () => {
    const bars = fitBarSize(306, 12, 2, 10) * 2 + 2;
    expect(bars).toBeLessThan((306 / 12) * 0.75);
  });
  it('never goes below 2 px', () => {
    expect(fitBarSize(100, 60, 3, 10)).toBe(2);
    expect(fitBarSize(100, 0, 1, 20)).toBe(20);
  });
});

describe('fitLabels', () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  it('leaves the axis alone while every label fits', () => {
    expect(fitLabels(36, months)).toBeUndefined();
    expect(fitLabels(36, [])).toBeUndefined();
  });
  it('keeps every second label and always the last one', () => {
    expect(fitLabels(24, months)).toEqual(['Feb', 'Apr', 'Jun']);
  });
});

describe('fitRadius', () => {
  const labels = ['Groceries', 'Cafes', 'Transport', 'Shopping', 'Health', 'Travel'];
  it('is 120 px in a wide chart and smaller on a phone', () => {
    expect(fitRadius(480, labels)).toBe(120);
    expect(fitRadius(288, labels)).toBeLessThan(110);
  });
  it('ignores the length of the labels at the top and the bottom', () => {
    expect(fitRadius(480, ['A very long label over the chart', 'a', 'b', 'c'])).toBe(120);
  });
});
