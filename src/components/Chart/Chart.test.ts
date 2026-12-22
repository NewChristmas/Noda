import { describe, expect, it } from 'vitest';
import { valueAxisWidth } from './Chart';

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
