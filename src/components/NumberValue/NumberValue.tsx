import { useMemo, type HTMLAttributes } from 'react';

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
}

const secondary = new Set(['decimal', 'fraction']);
const unit = new Set(['currency', 'percentSign', 'unit', 'compact', 'literal']);

/** A formatted number: the digits are primary, the fraction and the unit are muted. Reads as one number. */
export function NumberValue({ value, size = 'md', locale, formatOptions, minimumFractionDigits, signDisplay, className, ...props }: NumberValueProps) {
  const options = { ...formatOptions, ...(minimumFractionDigits !== undefined && { minimumFractionDigits }), ...(signDisplay && { signDisplay }) };
  const key = JSON.stringify(options);
  const parts = useMemo(() => new Intl.NumberFormat(locale, options).formatToParts(value), [value, locale, key]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = sizes[size];
  return (
    <span {...props} className={`tabular-nums text-primary ${s.value} ${className ?? ''}`}>
      {parts.map((p, i) =>
        unit.has(p.type) ? (
          <span key={i} className={`text-secondary ${s.unit}`}>{p.value}</span>
        ) : secondary.has(p.type) ? (
          <span key={i} className="text-secondary">{p.value}</span>
        ) : (
          p.value
        ),
      )}
    </span>
  );
}
