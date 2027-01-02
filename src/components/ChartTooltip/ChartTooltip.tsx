import type { ReactNode } from 'react';

export interface ChartTooltipItem {
  name?: ReactNode;
  value?: unknown;
  /** Series color (Recharts puts it here). */
  color?: string;
}

export interface ChartTooltipProps {
  /** Recharts sets it; the tooltip renders nothing when false. Default true so it can be shown on its own. */
  active?: boolean;
  /** Figma "Series": one row per item, in legend order. Recharts passes it. */
  payload?: ChartTooltipItem[];
  /** Figma "Title": date or category. Recharts passes the x value. */
  label?: ReactNode;
  /** Figma "Title" formatting, e.g. month index to "September 2026". */
  labelFormatter?: (label: ReactNode) => ReactNode;
  /** Figma "Row": formats the value of a row. */
  formatter?: (value: never, name: ReactNode) => ReactNode;
  /** What happened at this point, such as a new version or an outage: a line for each, under the title. A function gets the x value. */
  notes?: ReactNode[] | ((label: ReactNode) => ReactNode[]);
  className?: string;
}

/**
 * Hover card for every chart. Use as the Recharts tooltip content:
 * `<Tooltip content={<ChartTooltip formatter={(v) => `$${v}`} />} />`.
 */
export function ChartTooltip({
  active = true,
  payload = [],
  label,
  labelFormatter,
  formatter,
  notes,
  className = '',
}: ChartTooltipProps) {
  if (!active || !payload.length) return null;
  return (
    // In the dark theme a step lighter than a chart card, so the tooltip stands out on the page and on the card.
    <div
      role="tooltip"
      className={`flex min-w-200 max-w-[min(320px,calc(100vw-32px))] flex-col gap-4 rounded-(--shape-chart-tooltip-container) bg-overlay px-12 py-8 text-p3 wrap-anywhere shadow-3 dark:bg-tertiary ${className}`}
    >
      {label != null && <div className="text-primary">{labelFormatter ? labelFormatter(label) : label}</div>}
      {(typeof notes === 'function' ? notes(label) : notes)?.map((note, i) => (
        <div key={i} className="text-secondary">
          {note}
        </div>
      ))}
      {payload.map((item, i) => (
        <div key={i} className="flex gap-8">
          {/* As tall as a line of text, so the mark stays at the first one. */}
          <span aria-hidden className="flex h-lh shrink-0 items-center">
            <span className="size-8 forced-color-adjust-none rounded-2" style={{ background: item.color }} />
          </span>
          {/* A value that does not fit next to the name goes under it. */}
          <span className="flex min-w-0 flex-1 flex-wrap gap-x-8">
            <span className="flex-auto text-secondary">{item.name}</span>
            <span className="font-medium text-primary tabular-nums">
              {formatter ? formatter(item.value as never, item.name) : String(item.value ?? '–')}
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}
