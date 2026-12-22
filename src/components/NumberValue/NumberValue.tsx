import { useMemo, type HTMLAttributes } from 'react';
import { RollingText } from './RollingText';
import { useAppLocale } from '../LocaleProvider/useMessages';

export type NumberValueSize = 'sm' | 'md' | 'lg' | 'xl';

// `value` carries the main type scale; `unit` is one step smaller (Figma: P1 Medium · H5 · H3 · H1 and P2 · P1 · H5 · H4).
const sizes: Record<NumberValueSize, { value: string; unit: string }> = {
  sm: { value: 'text-p1 font-medium', unit: 'text-p2' },
  md: { value: 'font-heading text-h5', unit: 'text-p1' },
  lg: { value: 'font-heading text-h3', unit: 'font-heading text-h5' },
  xl: { value: 'font-heading text-h1', unit: 'font-heading text-h4' },
};

export interface NumberValueProps extends HTMLAttributes<HTMLSpanElement> {
  value: number;
  size?: NumberValueSize;
  /** Intl.NumberFormat locale. Defaults to the user's locale: thin-space groups and a comma in Russian, a dot in English. */
  locale?: string;
  /** Figma "Unit", "Prefix", "Suffix": `style` ("currency", "percent", "unit"), `currency`, `unit`, `notation` ("compact") and so on. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Figma "Fraction": always show at least this many decimals (",50"). */
  minimumFractionDigits?: number;
  /** Figma "Sign": "always" shows "+" for positive numbers. */
  signDisplay?: Intl.NumberFormatOptions['signDisplay'];
  /** Digits roll to the new value when it changes; new digits fade in. Off under reduced motion. */
  animated?: boolean;
}

const secondary = new Set(['decimal', 'fraction']);
const unit = new Set(['currency', 'percentSign', 'unit', 'compact', 'literal']);

/** A formatted number: the digits are primary, the fraction and the unit are muted. Reads as one number. */
export function NumberValue({
  value,
  size = 'md',
  locale: localeProp,
  formatOptions,
  minimumFractionDigits,
  signDisplay,
  animated,
  className,
  ...props
}: NumberValueProps) {
  const locale = useAppLocale(localeProp);
  const options = {
    ...formatOptions,
    ...(minimumFractionDigits !== undefined && { minimumFractionDigits }),
    ...(signDisplay && { signDisplay }),
  };
  const key = JSON.stringify(options);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` is `options` serialised to a string, so a new object with the same values does not reformat.
  const parts = useMemo(() => new Intl.NumberFormat(locale, options).formatToParts(value), [value, locale, key]);
  const s = sizes[size];
  // Consecutive parts of one tone are merged into a segment, keyed from the right, so animated digits keep their places.
  const segments: { tone: 'primary' | 'secondary' | 'unit'; value: string }[] = [];
  for (const p of parts) {
    const tone = unit.has(p.type) ? 'unit' : secondary.has(p.type) ? 'secondary' : 'primary';
    const last = segments[segments.length - 1];
    if (last?.tone === tone) last.value += p.value;
    else segments.push({ tone, value: p.value });
  }
  const tones = { primary: '', secondary: 'text-secondary', unit: `text-secondary ${s.unit}` };
  return (
    <span {...props} className={`tabular-nums text-primary ${s.value} ${className ?? ''}`}>
      {/* Animated: the rolling columns are hidden from assistive tech, and the plain value is read instead. */}
      {animated && <span className="sr-only">{segments.map((g) => g.value).join('')}</span>}
      {segments.map((g, i) => {
        const key = `${g.tone}${segments.length - i}`;
        if (g.tone === 'primary' && !animated) return g.value;
        return (
          <span key={key} aria-hidden={animated || undefined} className={tones[g.tone] || undefined}>
            {animated && g.tone !== 'unit' ? <RollingText text={g.value} /> : g.value}
          </span>
        );
      })}
    </span>
  );
}
