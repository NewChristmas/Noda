import { expect, test } from 'vitest';
import { formatMediaTime } from './AudioPlayer';

test('formatMediaTime', () => {
  expect(formatMediaTime(0)).toBe('0:00');
  expect(formatMediaTime(135)).toBe('2:15');
  expect(formatMediaTime(3725)).toBe('1:02:05');
  expect(formatMediaTime(NaN)).toBe('0:00');
});
