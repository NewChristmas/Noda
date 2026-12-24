import { expect, test } from 'vitest';
import { plainSpaces } from './plainSpaces';

test('thin and narrow spaces become ordinary ones', () => {
  expect(plainSpaces('3:30\u202fPM')).toBe('3:30 PM');
  expect(plainSpaces('January\u2009–\u2009February 2026')).toBe('January – February 2026');
});

test('other characters stay, no-break spaces and text direction marks too', () => {
  expect(plainSpaces('1\u00a0000 \u2066a\u2069')).toBe('1\u00a0000 \u2066a\u2069');
});
