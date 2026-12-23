import { expect, test } from 'vitest';
import { toMs } from './toMs';

test('reads a duration token in milliseconds or seconds', () => {
  expect(toMs('200ms')).toBe(200);
  expect(toMs(' 200ms ')).toBe(200);
  expect(toMs('.2s')).toBe(200);
  expect(toMs('0.5s')).toBe(500);
  expect(toMs('')).toBeNaN();
});
