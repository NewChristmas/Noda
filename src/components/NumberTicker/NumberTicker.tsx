import { useMemo, useRef, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { useAppLocale } from '../LocaleProvider/useMessages';
import { ROWS } from './rollPath';
import { rowOffset, useRoll } from './useRoll';

export interface NumberTickerProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Figma "Value": the raw number. Every change rolls the digits to the new value. */
  value: number;
  /** Figma "Format" (Number, Currency, Percent): any `Intl.NumberFormat` options. */
  format?: Intl.NumberFormatOptions;
  /** Intl.NumberFormat locale. Defaults to the app's or the user's locale. */
  locale?: string;
  /** Length of a roll, in ms. Default 900. */
  duration?: number;
  /** Wait before the first count-in, in ms, to start several numbers one after another. Default 0. */
  delay?: number;
}

interface Character {
  key: string;
  char: string;
  /** 0–9 for a rolling digit; undefined for a sign, separator, currency or unit. */
  digit?: number;
}

/** Characters with keys by place (ones, tens, tenths), so a digit keeps its column when the number gets longer. */
function toCharacters(parts: Intl.NumberFormatPart[], digits: string[]): Character[] {
  const integers = parts.filter((p) => p.type === 'integer').reduce((n, p) => n + [...p.value].length, 0);
  const groups = parts.filter((p) => p.type === 'group').length;
  let integer = 0;
  let group = 0;
  return parts.flatMap((part) => {
    if (part.type === 'group') return { key: `group${groups - group++}`, char: part.value };
    if (part.type !== 'integer' && part.type !== 'fraction') return { key: part.type, char: part.value };
    return [...part.value].map((char, i) => {
      const digit = digits.indexOf(char);
      const place = part.type === 'integer' ? integers - integer++ : i;
      return { key: `${part.type}${place}`, char, digit: digit < 0 ? undefined : digit };
    });
  });
}

/**
 * An odometer number: every digit rolls to its new value, up when the number grows and down when it shrinks, and
 * counts in from zero the first time it is on screen. Size, weight and colour come from the parent. Screen readers
 * hear the final number once; under reduced motion the value changes at once.
 */
export function NumberTicker({
  value,
  format,
  locale: localeProp,
  duration = 900,
  delay = 0,
  className,
  ...props
}: NumberTickerProps) {
  const locale = useAppLocale(localeProp);
  const ref = useRef<HTMLSpanElement>(null);
  const formatKey = JSON.stringify(format);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `formatKey` is `format` serialised to a string, so a new object with the same values does not reformat.
  const formatter = useMemo(() => new Intl.NumberFormat(locale, format), [locale, formatKey]);
  // The locale's own digits: Arabic and Hindi numbers roll through their numerals.
  const digits = useMemo(() => {
    const { locale: resolved, numberingSystem } = formatter.resolvedOptions();
    const plain = new Intl.NumberFormat(resolved, { numberingSystem, useGrouping: false });
    return Array.from({ length: 10 }, (_, n) => plain.format(n));
  }, [formatter]);
  const text = formatter.format(value);
  const characters = toCharacters(formatter.formatToParts(value), digits);
  useRoll(ref, value, text, { duration, delay });

  return (
    <span {...props} ref={ref} className={cx('tabular-nums', className)}>
      <span aria-live="polite" className="sr-only">
        {text}
      </span>
      {/* Digits read from left to right in every language. */}
      <span aria-hidden dir="ltr" className="inline-flex whitespace-pre">
        {characters.map(({ key, char, digit }) =>
          digit === undefined ? (
            <span key={key}>{char}</span>
          ) : (
            <span key={key} className="h-[1lh] overflow-hidden">
              <span data-digit={digit} className="flex flex-col" style={{ transform: rowOffset(digit) }}>
                {Array.from({ length: ROWS }, (_, row) => (
                  <span key={row} className="h-[1lh]">
                    {digits[row % 10]}
                  </span>
                ))}
              </span>
            </span>
          ),
        )}
      </span>
    </span>
  );
}
