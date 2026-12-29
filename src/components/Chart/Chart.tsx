import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { useId, useMemo, useState, useSyncExternalStore, type ReactElement, type ReactNode } from 'react';
import { Rectangle, ResponsiveContainer, useActiveTooltipLabel } from 'recharts';

/*
 * Shared foundation of every Noda chart (Line, Area, Bar, Composed, Pie, Radar, Radial).
 * Colors are CSS variables passed as SVG attributes, so light/dark switch without a re-render.
 */

/** Number of series colors defined in tokens (`--color-chart-series-1..6`). */
export const SERIES_COUNT = 6;

/** Series color for a zero-based index, as a CSS variable string: `seriesColor(0)` is `var(--color-chart-series-1)`. Cycles after 6. */
export function seriesColor(index: number): string {
  return `var(--color-chart-series-${(index % SERIES_COUNT) + 1})`;
}

/** Neutral color for a comparison series (e.g. "Last month"). */
export const comparisonColor = 'var(--text-color-tertiary)';

/** Dash pattern Figma uses for a comparison series; pass it as `strokeDasharray`. */
export const comparisonDash = '4 4';

const query = '(prefers-reduced-motion: reduce)';
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(query);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
};

/** True when the user asked for reduced motion. Updates live. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * Value for Recharts' `isAnimationActive`. Pass `animate={false}` to force it off; reduced motion always turns it off.
 * Recharts paints the final state at once when it is off.
 */
export function useChartAnimation(animate = true): boolean {
  // Call the hook on every render, before the `animate` check: hooks must run in the same order each time.
  const reduced = usePrefersReducedMotion();
  return animate && !reduced;
}

/** Axis label style: Caption C2, text/secondary. Used inside `tick`. */
export const axisTick = { fill: 'var(--text-color-secondary)', fontSize: 12 } as const;

/** Spread on `<CartesianGrid>`: horizontal lines only, border/secondary. */
export const gridProps = { vertical: false, stroke: 'var(--border-color-secondary)' } as const;

/** Spread on the category `<XAxis>`: no ticks, border/primary baseline. Add `dataKey`. */
export const xAxisProps = {
  tickLine: false,
  axisLine: { stroke: 'var(--border-color-primary)' },
  tick: axisTick,
  tickMargin: 8,
} as const;

/** Spread on the value `<YAxis>`: no line or ticks, compact labels ("25K"), starts at zero. */
export const yAxisProps = {
  tickLine: false,
  axisLine: false,
  tick: axisTick,
  width: 40,
  domain: [0, 'auto'],
  tickFormatter: (v: number) => new Intl.NumberFormat('en', { notation: 'compact' }).format(v),
} as const;

/** Formats value axis labels like `yAxisProps` does, in the app's language. */
export function useCompactFormat(): (v: number) => string {
  const locale = useAppLocale();
  return useMemo(() => {
    if (!locale) return yAxisProps.tickFormatter;
    const compact = new Intl.NumberFormat(locale, { notation: 'compact' });
    return (v) => compact.format(v);
  }, [locale]);
}

// Rounded up to two digits, as the last tick of the axis is: 312 becomes 320. Above 80 the axis goes on to 100.
const niceMax = (v: number) => {
  if (!v || !Number.isFinite(v)) return 0;
  const power = 10 ** Math.floor(Math.log10(Math.abs(v)));
  if (Math.abs(v) > 8 * power) return Math.sign(v) * 10 * power;
  const step = power / 10;
  return Math.sign(v) * Math.ceil(Math.abs(v) / step) * step;
};
// Widths of 12 px glyphs. Close enough for an axis, and unlike measuring it works on the server.
export const labelWidth = (text: string) =>
  [...text].reduce((w, c) => w + (/[.,:\s]/.test(c) ? 3.5 : /[-−]/.test(c) ? 5.5 : /[MW%₽]/.test(c) ? 10 : 7), 0);

/** Width of the value axis: 40 px, or more when the longest label ("−350M", "$1,200,000") needs it. */
export function valueAxisWidth(
  data: Record<string, unknown>[],
  keys: string[],
  format: (value: number) => string,
  stacked = false,
) {
  let min = 0;
  let max = 0;
  for (const row of data) {
    const values = keys.map((k) => Number(row[k])).filter(Number.isFinite);
    const sum = (sign: number) => values.filter((v) => v * sign > 0).reduce((a, b) => a + b, 0);
    min = Math.min(min, stacked ? sum(-1) : Math.min(0, ...values));
    max = Math.max(max, stacked ? sum(1) : Math.max(0, ...values));
  }
  const widest = Math.max(...[min, max].map((v) => labelWidth(String(format(niceMax(v))))));
  return Math.max(yAxisProps.width, Math.ceil(widest) + 10);
}

/** Width of the chart until it is measured (also on the server). */
const FIRST_WIDTH = 480;

/** Width of the chart, for parts that Recharts keeps at a fixed size. Pass the setter to `Chart` as `onResize`. */
export function useChartWidth(): [number, (width: number) => void] {
  const [width, setWidth] = useState(FIRST_WIDTH);
  // A hidden chart measures 0: keep the last real width.
  return [width, (w) => w > 0 && setWidth(w)];
}

/** Bar width: `max`, or less when a category is too narrow for its bars and the space around them. */
export function fitBarSize(plotWidth: number, categories: number, bars: number, max: number) {
  const room = (plotWidth / Math.max(1, categories)) * 0.7 - BAR_GAP * (bars - 1);
  return Math.max(2, Math.min(max, Math.floor(room / bars)));
}
/** Space between the bars of one category. */
export const BAR_GAP = 2;

/**
 * `ticks` of the category axis when its labels don't fit side by side: every second, third... value, counted from the
 * last one. `undefined` while they all fit. Left to itself, Recharts drops them unevenly: "Apr Jun Jul Aug Oct".
 * `step` is the distance between two categories.
 */
export function fitLabels(step: number, values: unknown[]) {
  const widest = Math.max(0, ...values.map((v) => labelWidth(String(v))));
  const every = Math.ceil((widest + 8) / Math.max(1, step));
  if (every <= 1) return undefined;
  return values.filter((_, i) => (values.length - 1 - i) % every === 0) as (string | number)[];
}

/** Spread on `<Tooltip>` for cartesian charts: crosshair border/strong, 12 px from the pointer, no animation. */
export const tooltipProps = {
  cursor: { stroke: 'var(--border-color-strong)', strokeWidth: 1 },
  offset: 12,
  isAnimationActive: false,
  wrapperStyle: { outline: 'none', zIndex: 1 },
} as const;

/** Hover marker for a line/area series: 10 px dot with a 2 px ring in the color of the surface. */
export const activeDot = (color: string) => ({
  r: 5,
  fill: color,
  stroke: 'var(--surface, var(--background-color-primary))',
  strokeWidth: 2,
});

/** Plot margins so the last x label and the top grid line are not clipped. */
export const chartMargin = { top: 8, right: 12, bottom: 0, left: 0 } as const;

export interface LegendItem {
  name: string;
  /** CSS color, usually `seriesColor(i)`. */
  color: string;
  /** Dashed marker for a comparison series. */
  dashed?: boolean;
  /** `line` (default, a 12 px stroke) or `square` (8 px, for bars and slices). */
  marker?: 'line' | 'square';
}

/** Legend as real text above the chart (Figma "Legend"). Marker plus name; color is never the only carrier because the name is always shown. */
export function ChartLegend({ items, className = '' }: { items: LegendItem[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap items-center gap-x-16 gap-y-4 text-c2 font-normal text-secondary ${className}`}>
      {items.map(({ name, color, dashed, marker = 'line' }) => (
        <li key={name} className="flex items-center gap-8">
          {marker === 'square' ? (
            <span aria-hidden className="size-8 forced-color-adjust-none rounded-2" style={{ background: color }} />
          ) : (
            <span
              aria-hidden
              className="w-12 forced-color-adjust-none border-t-2"
              style={{ borderColor: color, borderStyle: dashed ? 'dashed' : 'solid' }}
            />
          )}
          {name}
        </li>
      ))}
    </ul>
  );
}

export interface ChartDataTableProps {
  /** Table caption, e.g. "Spending and income by month". */
  caption: string;
  data: Record<string, unknown>[];
  /** Key of the category (x) value. */
  xKey: string;
  series: { key: string; name: string }[];
  /** Formats a cell value. */
  format?: (value: number) => ReactNode;
  /** Header of the category column. Default "Category". */
  xLabel?: string;
}

/** Visually hidden table with the same values as the chart (the Figma accessibility fallback). */
export function ChartDataTable({
  caption,
  data,
  xKey,
  series,
  format = (v) => String(v),
  xLabel: xLabelProp,
}: ChartDataTableProps) {
  const t = useMessages();
  const xLabel = xLabelProp ?? t('common.category');
  return (
    // The wrapper is hidden, not the table: a table is never narrower than its content and would widen the page.
    <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{xLabel}</th>
            {series.map((s) => (
              <th key={s.key} scope="col">
                {s.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              <th scope="row">{String(row[xKey])}</th>
              {series.map((s) => (
                <td key={s.key}>{row[s.key] == null ? '' : format(row[s.key] as number)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface ChartProps {
  /** Accessible name of the chart; state the trend ("Spending rose from 42K in January to 88K in November"). */
  label: string;
  /** More for screen readers, read after the name: the lowest and the highest value, a target. Not shown. */
  description?: string;
  /** Plot height in px. The width follows the parent. Default 240. */
  height?: number;
  /** Rendered above the plot, outside the labelled figure: usually a `ChartLegend`. */
  legend?: ReactNode;
  /** Rendered after the plot: usually a `ChartDataTable`. */
  fallback?: ReactNode;
  className?: string;
  /** Called with the width of the plot when it is measured and every time it changes. */
  onResize?: (width: number) => void;
  /** One Recharts chart element (`<LineChart>`, `<BarChart>`, `<PieChart>`...). It must not set its own width or height. */
  children: ReactElement;
}

/**
 * Container of every chart: responsive (fills the parent's width), a labelled `role="figure"`, legend above, hidden data table below.
 * The Recharts svg inside is focusable (its `accessibilityLayer`, on by default): arrow keys move the active point and show the tooltip.
 * Every chart must leave `accessibilityLayer` on and must not wrap the plot in `role="img"` (axe: nested-interactive).
 * The first paint already has a size (`initialDimension`), so snapshots do not flash an empty plot.
 */
export function Chart({
  label,
  description,
  height = 240,
  legend,
  fallback,
  className = '',
  onResize,
  children,
}: ChartProps) {
  const descriptionId = useId();
  return (
    <div className={`flex w-full min-w-0 flex-col gap-12 ${className}`}>
      {legend}
      <div
        role="figure"
        aria-label={label}
        aria-describedby={description ? descriptionId : undefined}
        style={{ height }}
        className="w-full rounded-4 [&_.recharts-surface:focus-visible]:focus-ring"
      >
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: FIRST_WIDTH, height }}
          onResize={onResize}
        >
          {children}
        </ResponsiveContainer>
      </div>
      {description && (
        <p id={descriptionId} className="sr-only">
          {description}
        </p>
      )}
      {fallback}
    </div>
  );
}

export interface CartesianSeries {
  /** Key of the value in each `data` row. */
  key: string;
  /** Legend, tooltip and table name. */
  name: string;
  /** CSS color. Defaults to `seriesColor(index)`; a filter must not repaint it, so index by the full series list. */
  color?: string;
  /** Figma "comparison": dashed line, e.g. `comparisonDash`. */
  strokeDasharray?: string;
}

/** Props shared by the cartesian charts (Line, Area, Bar, Composed). Names follow the Figma "Figma property → Code" tables. */
export interface CartesianChartProps {
  /** Figma "Series": rows, e.g. `[{ month: 'Jan', spending: 42000 }]`. */
  data: Record<string, unknown>[];
  /** Series to draw (one to three in Figma), in legend order. */
  series: CartesianSeries[];
  /** Key of the category value in each row. Default `x`. */
  xKey?: string;
  /** Figma "State": index of the point shown as hovered (crosshair, markers, tooltip). Leave undefined for the default state. */
  activeIndex?: number;
  /** Figma "Legend". Default true. */
  legend?: boolean;
  /** Figma "Grid". Default true. */
  grid?: boolean;
  /** Accessible name; state the trend. */
  label: string;
  height?: number;
  /** Formats values in the tooltip and the table. */
  valueFormatter?: (value: number) => ReactNode;
  /** Formats the tooltip title (the x value). */
  labelFormatter?: (label: ReactNode) => ReactNode;
  /** Formats y-axis labels. Default compact ("25K"). */
  tickFormatter?: (value: number) => string;
  /** Set false to skip the draw-in animation (reduced motion already does). */
  animate?: boolean;
  className?: string;
}

/** Legend items for a list of series, colored by position. */
export function legendItems(series: CartesianSeries[], marker?: LegendItem['marker']): LegendItem[] {
  return series.map((s, i) => ({
    name: s.name,
    color: s.color ?? seriesColor(i),
    dashed: !!s.strokeDasharray,
    marker,
  }));
}

/**
 * `shape` for `<Bar>` (pass as an element: `shape={<DimmedBar xKey={xKey} />}`): while a category is active (hover, `activeIndex` or arrow keys)
 * every other bar drops to 40% opacity (Figma "Hover"). Recharts passes the rest.
 */
// biome-ignore lint/suspicious/noExplicitAny: Recharts passes untyped shape props straight through to <Rectangle>.
export function DimmedBar({ xKey, ...props }: { xKey: string } & Record<string, any>) {
  const active = useActiveTooltipLabel();
  const dim = active != null && props.payload?.[xKey] !== active;
  return <Rectangle {...props} fillOpacity={dim ? 0.4 : 1} />;
}
