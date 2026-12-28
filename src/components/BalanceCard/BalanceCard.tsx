import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Eye, EyeSlash } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { IconButton } from '../IconButton/IconButton';
import { NumberValue } from '../NumberValue/NumberValue';

export type BalanceCardVariant = 'card' | 'plain';
export type BalanceCardTone = 'neutral' | 'success' | 'danger';

export interface BalanceCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** `card` sits on bg/secondary, `plain` has no surface (for a screen header). */
  variant?: BalanceCardVariant;
  /** "Total balance". Also names the region. */
  title: ReactNode;
  value: number;
  /** ISO currency code; formats the value as money. */
  currency?: string;
  locale?: string;
  /** A line under the value: "Updated 7 Aug", "+$120 today". */
  caption?: ReactNode;
  /** A TrendChip next to the caption. */
  trend?: ReactNode;
  /** Points of the sparkline at the end of the value row. */
  chartData?: number[];
  /** Colour of the sparkline. Default `success`. */
  tone?: BalanceCardTone;
  /** Hide the amount behind dots. Adds an eye button next to the title. */
  isValueHidden?: boolean;
  defaultValueHidden?: boolean;
  onValueHiddenChange?: (hidden: boolean) => void;
  /** Show the eye button. Default true when hiding is used (`isValueHidden`, `defaultValueHidden` or the handler). */
  hideToggle?: boolean;
  /** Content at the end of the title row, such as a Currency Select. */
  headerEnd?: ReactNode;
  /** Below everything, usually `QuickActions`. */
  children?: ReactNode;
}

const tones: Record<BalanceCardTone, string> = {
  neutral: 'text-(color:--color-chart-series-1)',
  success: 'text-status-success',
  danger: 'text-status-danger',
};

function points(data: number[], w: number, h: number, pad: number) {
  const min = Math.min(...data),
    span = Math.max(...data) - min || 1;
  return data.map(
    (v, i) =>
      [pad + (i / Math.max(data.length - 1, 1)) * (w - pad * 2), pad + (1 - (v - min) / span) * (h - pad * 2)] as const,
  );
}

/** The sparkline draws itself in, then its last point keeps a soft pulse. */
function Sparkline({ data, tone }: { data: number[]; tone: BalanceCardTone }) {
  const reduce = useReducedMotion();
  const w = 120,
    h = 44,
    pad = 6;
  if (data.length < 2) return null;
  const pts = points(data, w, h, pad);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const [ex, ey] = pts[pts.length - 1];
  // Another account or period: the line bends into its new shape. A different number of points cannot bend, so it is drawn anew.
  const bend = { duration: reduce ? 0 : 0.5, ease: [0.2, 0, 0, 1] } as const;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${w} ${h}`}
      className={`h-44 w-120 shrink-0 overflow-visible transition-[color] duration-(--duration-slow) motion-reduce:transition-none ${tones[tone]}`}
    >
      <motion.path
        key={data.length}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0, d }}
        animate={{ pathLength: 1, d }}
        transition={{ duration: 0.9, ease: [0.2, 0, 0, 1], d: bend }}
      />
      {!reduce && (
        <motion.circle
          r="4"
          fill="currentColor"
          initial={{ scale: 1, opacity: 0, cx: ex, cy: ey }}
          animate={{ scale: [1, 2.6], opacity: [0.35, 0], cx: ex, cy: ey }}
          transition={{ delay: 0.9, duration: 1.6, repeat: Infinity, ease: 'easeOut', cx: bend, cy: bend }}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
      )}
      <motion.circle
        r="4"
        fill="currentColor"
        initial={reduce ? false : { scale: 0, cx: ex, cy: ey }}
        animate={{ scale: 1, cx: ex, cy: ey }}
        transition={{ delay: 0.8, type: 'spring', duration: 0.4, bounce: 0.5, cx: bend, cy: bend }}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      />
    </svg>
  );
}

// A long amount is drawn smaller, so every digit stays in view. Below half the size it would be unreadable.
const MIN_SCALE = 0.5;

/** Scale at which `amount` fits the width of `row`. */
function useAmountScale() {
  const row = useRef<HTMLDivElement>(null);
  const amount = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    if (!row.current || !amount.current) return;
    const fit = () => {
      const { width } = amount.current!.getBoundingClientRect();
      const natural = width / Number(amount.current!.style.zoom || 1);
      const next = natural ? Math.floor((row.current!.getBoundingClientRect().width / natural) * 100) / 100 : 1;
      setScale(Math.max(MIN_SCALE, Math.min(1, next)));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(row.current);
    observer.observe(amount.current);
    return () => observer.disconnect();
  }, []);
  return { row, amount, scale };
}

/** A balance at a glance: title, a large amount with a muted fraction, a caption and a sparkline, with the main actions below. */
export function BalanceCard({
  variant = 'card',
  title,
  value,
  currency,
  locale,
  caption,
  trend,
  chartData,
  tone = 'success',
  isValueHidden,
  defaultValueHidden = false,
  onValueHiddenChange,
  hideToggle,
  headerEnd,
  children,
  className = '',
  ...props
}: BalanceCardProps) {
  const t = useMessages();
  const id = useId();
  const fit = useAmountScale();
  const [innerHidden, setInnerHidden] = useState(defaultValueHidden);
  const hidden = isValueHidden ?? innerHidden;
  const showToggle = hideToggle ?? (isValueHidden !== undefined || defaultValueHidden || !!onValueHiddenChange);
  const toggle = () => {
    if (isValueHidden === undefined) setInnerHidden(!hidden);
    onValueHiddenChange?.(!hidden);
  };
  const formatOptions: Intl.NumberFormatOptions | undefined = currency ? { style: 'currency', currency } : undefined;
  return (
    <section
      data-surface={variant === 'card' ? 'secondary' : undefined}
      {...props}
      aria-labelledby={`${id}-title`}
      // Quick Actions inside the card take the page colour, so the tiles stand off the card.
      style={
        variant === 'card'
          ? ({ '--quick-action-surface': 'var(--background-color-primary)', ...props.style } as CSSProperties)
          : props.style
      }
      className={`flex flex-col gap-16 ${variant === 'card' ? 'rounded-(--shape-card-container) bg-secondary p-16 forced-edge' : ''} ${className}`}
    >
      <div className="flex flex-col gap-4">
        <div className="flex min-h-32 items-center gap-4">
          <h2 id={`${id}-title`} className="m-0 min-w-0 break-words text-p2 text-secondary">
            {title}
          </h2>
          {showToggle && (
            <IconButton
              variant="ghost"
              size="sm"
              aria-label={t(hidden ? 'balanceCard.show' : 'balanceCard.hide')}
              icon={hidden ? <Eye /> : <EyeSlash />}
              onPress={toggle}
              className="rounded-full"
            />
          )}
          {headerEnd && <div className="ms-auto flex items-center">{headerEnd}</div>}
        </div>
        {/* The sparkline drops below an amount that needs the whole row. */}
        <div ref={fit.row} className="flex flex-wrap items-center justify-between gap-x-16 gap-y-4">
          <div ref={fit.amount} style={{ zoom: fit.scale }} className="relative shrink-0">
            <NumberValue
              value={value}
              size="xl"
              animated
              locale={locale}
              formatOptions={formatOptions}
              minimumFractionDigits={currency ? undefined : 2}
              aria-hidden={hidden || undefined}
              className={`block whitespace-nowrap transition-[filter,opacity] duration-(--duration-slow) ease-standard motion-reduce:transition-none ${hidden ? 'opacity-0 blur-md' : ''}`}
            />
            {hidden && (
              <span className="absolute inset-y-0 start-0 flex items-center font-heading text-h1 tracking-[0.1em] text-primary enter-pop">
                <span className="sr-only">{t('balanceCard.hidden')}</span>
                <span aria-hidden>••••</span>
              </span>
            )}
          </div>
          {chartData && <Sparkline data={chartData} tone={tone} />}
        </div>
        {(caption || trend) && (
          <div className="flex items-center gap-8 text-p3 text-secondary">
            {trend}
            {caption && <span className="truncate">{caption}</span>}
          </div>
        )}
      </div>
      {children}
    </section>
  );
}
