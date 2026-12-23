import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Scatter, ScatterChart, XAxis, YAxis, ZAxis, CartesianGrid } from 'recharts';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import {
  Chart,
  ChartDataTable,
  axisTick,
  gridProps,
  seriesColor,
  useCompactFormat,
  valueAxisWidth,
  xAxisProps,
  yAxisProps,
} from '../Chart/Chart';
import { ChartCard, ChartCardTile, type ChartCardProps } from '../ChartCard/ChartCard';

export interface ScatterPoint {
  x: number;
  y: number;
  /** Bubble size (any positive scale); ignored when `bubble` is false. */
  z?: number;
  /** Shown in the header while the point is active, before the series name. */
  name?: string;
}

export interface ScatterSeries {
  name: string;
  /** CSS color. Defaults to `seriesColor(index)`. */
  color?: string;
  points: ScatterPoint[];
}

/** The point shown as hovered (Figma "State" = hover). */
export interface ScatterActive {
  series: number;
  point: number;
}

export interface ScatterChartCardProps extends Omit<ChartCardProps, 'children' | 'headline' | 'onChange'> {
  /** Header value in the default state. While a point is active the header shows that point instead. */
  headline: ChartCardProps['headline'];
  series: ScatterSeries[];
  /** Figma "Bubble": size the dots by `z`. Default true. */
  bubble?: boolean;
  /** Figma "State": the active point. `null` is the default state. Controlled; use `defaultActive` to start in hover. */
  active?: ScatterActive | null;
  defaultActive?: ScatterActive | null;
  onActiveChange?: (active: ScatterActive | null) => void;
  /** Figma "Tiles": one per series. Defaults to the average of each series' `y`. */
  tiles?: { label: string; value: string }[];
  /** Formats a `y` value for the header, tiles and table. Default `toLocaleString('en')`. */
  format?: (y: number) => string;
  /** Label of the left end of the axis row (the y axis). */
  yLabel?: string;
  /** Label of the right end of the axis row (the x axis). */
  xLabel?: string;
  /** Accessible name of the chart. */
  label: string;
}

type DotData = { color: string; label: string; s: number; i: number };
const ActiveCtx = createContext<{ cur: ScatterActive | null; set: (a: ScatterActive | null) => void }>({
  cur: null,
  set: () => {},
});

/**
 * Module-level, and the data it reads is stable: Recharts remounts the points when `data` changes identity, which would drop keyboard focus.
 * Active state arrives through context instead.
 */
function Dot({ cx = 0, cy = 0, size = 50, payload }: { cx?: number; cy?: number; size?: number; payload?: DotData }) {
  const { cur, set } = useContext(ActiveCtx);
  const q = payload as DotData;
  const on = cur?.series === q.s && cur.point === q.i;
  return (
    <circle
      role="img"
      tabIndex={0}
      aria-label={q.label}
      cx={cx}
      cy={cy}
      r={Math.sqrt(size / Math.PI)}
      fill={q.color}
      stroke={on ? 'var(--text-color-primary)' : 'none'}
      strokeWidth={2}
      opacity={cur && cur.series !== q.s ? 0.35 : 1}
      className="cursor-default outline-none transition-opacity duration-(--duration-fast) motion-reduce:transition-none"
      onPointerEnter={() => set({ series: q.s, point: q.i })}
      onPointerLeave={() => set(null)}
      onFocus={() => set({ series: q.s, point: q.i })}
      onBlur={() => set(null)}
    />
  );
}

/** Scatter plot in a Chart Card; a point (pointer or keyboard focus) becomes the header and dims the other series. */
export function ScatterChartCard({
  series,
  bubble = true,
  active,
  defaultActive = null,
  onActiveChange,
  tiles,
  format: formatProp,
  yLabel,
  xLabel,
  label,
  title,
  headline,
  unit,
  delta,
  style,
  ...card
}: ScatterChartCardProps) {
  const t = useMessages();
  const locale = useAppLocale();
  const localFormat = useCallback((v: number) => v.toLocaleString(locale ?? 'en'), [locale]);
  const format = formatProp ?? localFormat;
  const tick = useCompactFormat();
  const [inner, setInner] = useState<ScatterActive | null>(defaultActive);
  const cur = active === undefined ? inner : active;
  const set = (a: ScatterActive | null) => {
    setInner(a);
    onActiveChange?.(a);
  };
  const color = (i: number) => series[i].color ?? seriesColor(i);
  const p = cur && series[cur.series]?.points[cur.point];
  const plot = useMemo(
    () =>
      series.map((s, si) =>
        s.points.map((q, i) => ({
          ...q,
          s: si,
          i,
          color: s.color ?? seriesColor(si),
          label: `${q.name ?? s.name}, ${s.name}: x ${q.x}, y ${format(q.y)}`,
        })),
      ),
    [series, format],
  );
  const avg = (s: ScatterSeries) => Math.round(s.points.reduce((a, q) => a + q.y, 0) / (s.points.length || 1));
  const rows = series.flatMap((s) =>
    s.points.map((q) => ({ point: q.name ?? s.name, series: s.name, x: q.x, y: format(q.y) })),
  );
  // Memoised so a hover re-renders only the dots (through context): a re-render of the plot would remount them and drop keyboard focus.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the chart is rebuilt only when its data changes, not on hover.
  const plotEl = useMemo(
    () => (
      <Chart
        label={label}
        height={200}
        fallback={
          <ChartDataTable
            caption={label}
            data={rows}
            xKey="point"
            xLabel={t('scatterChart.point')}
            series={[
              { key: 'series', name: t('scatterChart.series') },
              { key: 'x', name: 'X' },
              { key: 'y', name: 'Y' },
            ]}
          />
        }
      >
        <ScatterChart accessibilityLayer={false} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid {...gridProps} strokeDasharray="4 4" />
          <XAxis {...xAxisProps} type="number" dataKey="x" domain={[0, 'auto']} tickCount={5} tick={axisTick} />
          <YAxis
            {...yAxisProps}
            type="number"
            dataKey="y"
            tickCount={4}
            width={valueAxisWidth(
              series.flatMap((s) => s.points.map(({ y }) => ({ y }))),
              ['y'],
              tick,
            )}
            tickFormatter={tick}
          />
          <ZAxis dataKey="z" range={bubble ? [60, 380] : [50, 50]} />
          {series.map((s, si) => (
            <Scatter
              key={s.name}
              data={plot[si]}
              isAnimationActive={false}
              shape={Dot}
              activeShape={false} // an active shape moves into a portal and remounts, which would drop keyboard focus
            />
          ))}
        </ScatterChart>
      </Chart>
    ),
    [plot, bubble, label, format, series, tick, t],
  );
  return (
    <ChartCard
      {...card}
      style={{ width: 576, ...style }}
      title={p ? `${p.name ? `${p.name} · ` : ''}${series[cur.series].name}` : title}
      headline={p ? format(p.y) : headline}
      unit={p ? undefined : unit}
      delta={p ? undefined : delta}
    >
      <ActiveCtx.Provider value={{ cur, set }}>{plotEl}</ActiveCtx.Provider>
      {(xLabel || yLabel) && (
        <div className="flex justify-between text-c2 text-secondary">
          <span>{yLabel}</span>
          <span>{xLabel}</span>
        </div>
      )}
      <div
        role="group"
        className="grid gap-8"
        style={{ gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))` }}
      >
        {series.map((s, i) => (
          <ChartCardTile
            key={s.name}
            color={color(i)}
            label={tiles?.[i]?.label ?? t('scatterChart.average', { name: s.name })}
            value={tiles?.[i]?.value ?? format(avg(s))}
            className={`transition-opacity duration-(--duration-fast) motion-reduce:transition-none ${cur && cur.series !== i ? 'opacity-40' : ''}`}
          />
        ))}
      </div>
    </ChartCard>
  );
}
