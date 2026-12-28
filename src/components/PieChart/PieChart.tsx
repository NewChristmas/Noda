import { useState, type ReactNode } from 'react';
import { Cell, Pie, PieChart as RPieChart, Tooltip } from 'recharts';
import { useMessages } from '../LocaleProvider/useMessages';
import { Chart, ChartDataTable, seriesColor, tooltipProps, useChartAnimation } from '../Chart/Chart';
import { ChartTooltip } from '../ChartTooltip/ChartTooltip';

export interface PieSlice {
  name: string;
  value: number;
  /** CSS color. Defaults to `seriesColor(index)`. */
  color?: string;
}

export interface ShareLegendItem {
  name: string;
  color: string;
  share: ReactNode;
}

/** Legend with the share per entry (Figma "Legend: name and share"). Shared with Radial Chart. */
export function ShareLegend({ items }: { items: ShareLegendItem[] }) {
  return (
    <ul className="flex w-160 max-w-full shrink-0 flex-col gap-8 text-p3">
      {items.map(({ name, color, share }) => (
        <li key={name} className="flex items-center gap-8">
          <span
            aria-hidden
            className="size-8 shrink-0 forced-color-adjust-none rounded-2"
            style={{ background: color }}
          />
          <span className="min-w-0 flex-1 break-words text-secondary">{name}</span>
          <span className="font-medium text-primary tabular-nums">{share}</span>
        </li>
      ))}
    </ul>
  );
}

export interface PieChartProps {
  /** Figma "Series": the slices, largest first, clockwise from 12 o'clock. Up to 5. */
  data: PieSlice[];
  /** Figma "Type": `0` is a pie (default), `'62%'` is the donut. */
  innerRadius?: number | string;
  /** Figma "Nested donut": a second, lighter ring inside (same categories, e.g. last month). */
  nested?: PieSlice[];
  /** Donut centre: the total (Header H5). */
  centerValue?: ReactNode;
  /** Donut centre: its caption (Paragraph P3). */
  centerLabel?: ReactNode;
  /** Figma "State": index of the slice shown as hovered (others dim to 40%, tooltip). */
  activeIndex?: number;
  /** Figma "Legend". Default true. */
  legend?: boolean;
  /** Accessible name; name the largest share. */
  label: string;
  /** Plot size in px (it is square). Default 200. */
  height?: number;
  /** Formats the amount in the tooltip and table. */
  valueFormatter?: (value: number) => ReactNode;
  /** Tooltip row reads "38% of {shareOf}". Default "total". */
  shareOf?: string;
  animate?: boolean;
  className?: string;
}

const percent = (v: number, total: number) => `${Math.round((v / total) * 100)}%`;

/** One total split into parts; the donut puts the total in the centre. */
export function PieChart({
  data,
  innerRadius = 0,
  nested,
  centerValue,
  centerLabel,
  activeIndex,
  legend = true,
  label,
  height = 200,
  valueFormatter,
  shareOf: shareOfProp,
  animate,
  className = '',
}: PieChartProps) {
  const t = useMessages();
  const shareOf = shareOfProp ?? t('pieChart.total');
  const isAnimationActive = useChartAnimation(animate);
  const [hovered, setHovered] = useState<number>();
  const active = hovered ?? activeIndex;
  const total = data.reduce((s, d) => s + d.value, 0);
  const fmt = (v: number) => (valueFormatter ? valueFormatter(v) : v);
  const rows = data.map((d) => ({ ...d, share: percent(d.value, total) }));
  const cells = (slices: PieSlice[], dim = 1) =>
    slices.map((s, i) => (
      <Cell
        key={s.name}
        fill={s.color ?? seriesColor(i)}
        stroke="var(--background-color-primary)"
        strokeWidth={2}
        fillOpacity={(active == null || active === i ? 1 : 0.4) * dim}
      />
    ));
  const pie = (slices: PieSlice[], inner: number | string, outer: string, dim?: number) => (
    <Pie
      data={slices}
      dataKey="value"
      nameKey="name"
      innerRadius={inner}
      outerRadius={outer}
      startAngle={90}
      endAngle={-270}
      onMouseEnter={(_, i) => setHovered(i)}
      onMouseLeave={() => setHovered(undefined)}
      isAnimationActive={isAnimationActive}
    >
      {cells(slices, dim)}
    </Pie>
  );
  return (
    <div className={`flex flex-wrap items-center gap-24 ${className}`}>
      <div className="relative shrink-0" style={{ width: height }}>
        <Chart
          label={label}
          height={height}
          fallback={
            <ChartDataTable
              caption={label}
              data={rows}
              xKey="name"
              xLabel={t('common.category')}
              series={[
                { key: 'value', name: t('pieChart.amount') },
                { key: 'share', name: t('pieChart.share') },
              ]}
              format={((v: unknown) => (typeof v === 'string' ? v : fmt(v as number))) as never}
            />
          }
        >
          <RPieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <Tooltip
              {...tooltipProps}
              cursor={false}
              defaultIndex={activeIndex}
              content={({ active: on, payload }) => {
                const p = payload?.[0];
                if (!on || !p) return null;
                const slice = p.payload as PieSlice;
                const i = data.findIndex((d) => d.name === slice.name);
                return (
                  <ChartTooltip
                    label={slice.name}
                    payload={[
                      {
                        name: t('pieChart.shareOf', { percent: percent(slice.value, total), total: shareOf }),
                        value: slice.value,
                        color: data[i]?.color ?? seriesColor(i),
                      },
                    ]}
                    formatter={fmt as never}
                  />
                );
              }}
            />
            {pie(data, nested ? '82%' : innerRadius, '100%')}
            {nested && pie(nested, '36%', '70%', 0.5)}
          </RPieChart>
        </Chart>
        {(centerValue != null || centerLabel != null) && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center justify-center"
            style={{ height }}
          >
            <span className="font-heading text-h5 text-primary">{centerValue}</span>
            <span className="text-p3 text-secondary">{centerLabel}</span>
          </div>
        )}
      </div>
      {legend && (
        <ShareLegend
          items={data.map((d, i) => ({
            name: d.name,
            color: d.color ?? seriesColor(i),
            share: percent(d.value, total),
          }))}
        />
      )}
    </div>
  );
}
