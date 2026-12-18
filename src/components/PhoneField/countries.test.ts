import { describe, expect, it } from 'vitest';
import { countries, countryByIso, formatPhone, maxDigits, parseInternational } from './countries';
import { flagLoaders } from './flags';

const files = Object.keys(flagLoaders);

describe('countries', () => {
  it('every country has a flag file and a unique ISO code', () => {
    for (const c of countries) expect(files, c.name).toContain(c.flag);
    expect(new Set(countries.map((c) => c.iso)).size).toBe(countries.length);
  });
  it('formats by mask without trailing separators', () => {
    const ru = countryByIso('ru')!;
    expect(formatPhone('9121234567', ru)).toBe('912 123-45-67');
    expect(formatPhone('9121', ru)).toBe('912 1');
    expect(formatPhone('912', ru)).toBe('912');
    expect(maxDigits(ru)).toBe(10);
    expect(formatPhone('2025550123', countryByIso('US')!)).toBe('(202) 555-0123');
  });
  it('parses pasted international numbers', () => {
    expect(parseInternational('+7 912 123-45-67')).toMatchObject({ country: { iso: 'RU' }, digits: '9121234567' });
    expect(parseInternational('+7 701 123 45 67', countryByIso('KZ'))).toMatchObject({ country: { iso: 'KZ' } });
    expect(parseInternational('+1 202 555 0123')).toMatchObject({ country: { iso: 'US' }, digits: '2025550123' });
    expect(parseInternational('+1876 555 0123')).toMatchObject({ country: { iso: 'JM' }, digits: '5550123' });
    expect(parseInternational('+44 20 7946 0958')).toMatchObject({ country: { iso: 'GB' } });
    expect(parseInternational('912 123')).toBeNull();
  });
});
