import { expect, test } from 'vitest';
import { hiddenSides } from './useEdgeFade';

test('fades only the sides that have more', () => {
  expect(hiddenSides(0, 200, 500, false)).toEqual({ left: false, right: true });
  expect(hiddenSides(100, 200, 500, false)).toEqual({ left: true, right: true });
  expect(hiddenSides(300, 200, 500, false)).toEqual({ left: true, right: false });
});

test('starts from the right side in RTL', () => {
  expect(hiddenSides(0, 200, 500, true)).toEqual({ left: true, right: false });
  expect(hiddenSides(-300, 200, 500, true)).toEqual({ left: false, right: true });
});

test('does not fade when everything fits', () => {
  expect(hiddenSides(0, 200, 200, false)).toEqual({ left: false, right: false });
  expect(hiddenSides(0, 200, 200, true)).toEqual({ left: false, right: false });
});
