import { describe, expect, it } from 'vitest';
import { localNames } from './localNames';

describe('localNames', () => {
  it('keeps the library names without a locale and in English', () => {
    expect(localNames('region')).toBeNull();
    expect(localNames('region', 'en-GB')).toBeNull();
  });
  it('names countries and currencies in the language', () => {
    expect(localNames('region', 'ru')?.('DE')).toBe('Германия');
    expect(localNames('currency', 'ru')?.('USD')).toBe('Доллар США');
  });
  it('falls back for a code that is not in ISO', () => {
    expect(localNames('currency', 'ru')?.('USDT', 'Tether')).toBe('Tether');
  });
});
