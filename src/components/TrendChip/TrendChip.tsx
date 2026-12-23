import { useMessages } from '../LocaleProvider/useMessages';
import type { HTMLAttributes, ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucevias';

export type Trend = 'up' | 'down' | 'neutral';
export type TrendChipVariant = 'primary' | 'secondary' | 'soft' | 'tertiary';
export type TrendChipSize = 'sm' | 'md' | 'lg';

// Up is success and down is danger; flip them in your data if "up" is bad (e.g. spending).
const colors: Record<Trend, Record<TrendChipVariant, string>> = {
  up: {
    primary: 'bg-status-success text-on-color',
    secondary: 'bg-tertiary dark:bg-secondary text-status-success',
    soft: 'bg-status-success-subtle text-status-success',
    tertiary: 'text-status-success',
  },
  down: {
    primary: 'bg-status-danger text-on-color',
    secondary: 'bg-tertiary dark:bg-secondary text-status-danger',
    soft: 'bg-status-danger-subtle text-status-danger',
    tertiary: 'text-status-danger',
  },
  neutral: {
    primary: 'bg-inverse text-inverse',
    secondary: 'bg-tertiary text-secondary',
    soft: 'bg-secondary text-secondary',
    tertiary: 'text-secondary',
  },
};

const sizes: Record<TrendChipSize, string> = {
  sm: 'h-20 gap-2 text-c2 [&_svg]:shrink-0 [&_svg]:size-12',
  md: 'h-28 gap-4 text-c1 [&_svg]:shrink-0 [&_svg]:size-14',
  lg: 'h-28 gap-4 text-p2 font-medium [&_svg]:shrink-0 [&_svg]:size-16',
};

// Tighter on the arrow side: the arrow is lighter than text and has empty space of its own.
const padding: Record<TrendChipSize, { text: string; arrow: string }> = {
  sm: { text: 'px-6', arrow: 'ps-4' },
  md: { text: 'px-8', arrow: 'ps-4' },
  lg: { text: 'px-12', arrow: 'ps-8' },
};

const icons = { up: ArrowUpRight, down: ArrowDownRight, neutral: Minus };
const words = { up: 'trendChip.up', down: 'trendChip.down', neutral: 'trendChip.neutral' } as const;

export interface TrendChipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'prefix'> {
  trend?: Trend;
  variant?: TrendChipVariant;
  size?: TrendChipSize;
  /** Figma "Icon" (off): hides the arrow. */
  hideIcon?: boolean;
  /** Figma ".Prefix", e.g. "+". */
  prefix?: ReactNode;
  /** Figma ".Suffix", e.g. "MoM". */
  suffix?: ReactNode;
  /** Figma "Value", e.g. "3.3%". */
  children?: ReactNode;
}

export function TrendChip({
  trend = 'up',
  variant = 'soft',
  size = 'md',
  hideIcon,
  prefix,
  suffix,
  className,
  children,
  ...props
}: TrendChipProps) {
  const t = useMessages();
  const Icon = icons[trend];
  return (
    <span
      {...props}
      className={`inline-flex max-w-full shrink-0 items-center whitespace-nowrap rounded-(--shape-trend-chip-container) tabular-nums ${colors[trend][variant]} ${variant === 'tertiary' ? '' : `${padding[size].text} ${hideIcon ? '' : padding[size].arrow}`} ${sizes[size]} ${className ?? ''}`}
    >
      {/* The arrow is decorative, so the direction is also spoken. */}
      <span className="sr-only">{t(words[trend])}</span>
      {!hideIcon && <Icon aria-hidden />}
      {prefix && <TrendChip.Prefix>{prefix}</TrendChip.Prefix>}
      <span className="min-w-0 truncate">{children}</span>
      {suffix && <TrendChip.Suffix>{suffix}</TrendChip.Suffix>}
    </span>
  );
}

TrendChip.Prefix = function TrendChipPrefix(props: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} />;
};
TrendChip.Suffix = function TrendChipSuffix({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  // Shortened long before the value is.
  return <span {...props} className={`min-w-0 shrink-1000 truncate ${className}`} />;
};
