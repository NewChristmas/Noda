import { describe, expect, it } from 'vitest';
import { cx } from './cx';

describe('cx', () => {
  it('joins parts with one space', () => {
    expect(cx('a', 'b c', 'd')).toBe('a b c d');
  });

  it('skips empty and falsy parts', () => {
    expect(cx('a', '', false, null, undefined, 0, 'b')).toBe('a b');
  });

  it('returns an empty string when nothing is left', () => {
    expect(cx(false, '')).toBe('');
  });
});
