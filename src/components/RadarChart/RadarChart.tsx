import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart as RRadarChart, Tooltip } from 'recharts';
import {
  Chart,
  ChartDataTable,
  ChartLegend,
  axisTick,
  labelWidth,
  legendItems,
  seriesColor,
  tooltipProps,
  useChartAnimation,
  useChartWidth,
  type CartesianChartProps,
} from '../Chart/Chart';
import { ChartTooltip } from '../ChartTooltip/ChartTooltip';

export type RadarChartProps = Omit<CartesianChartProps, 'grid' | 'tickFormatter' | 'labelFormatter'>;

/** Outer ring border/primary, the inner rings keep border/secondary. */
const outerRing = '[&_.recharts-polar-grid-concentric-polygon:last-of-type]:stroke-(--border-color-primary)';

const RADIUS = 120;
/** From the outer ring to a label. */
const LABEL_OFFSET = 8;

/** The largest radius, up to 120, that leaves room for the labels on both sides. */
export function fitRadius(width: number, labels: string[]) {
  const fits = labels.map((text, i) => {
    const side = Math.abs(Math.sin((2 * Math.PI * i) / labels.length));
    // The labels at the top and the bottom are centred over the chart.
    if (side < 0.01) return RADIUS;
    // Medium weight is a little wider than the regular one that `labelWidth` counts.
    return (width / 2 - labelWidth(text) * 1.05) / side - LABEL_OFFSET;
  });
  return Math.max(48, Math.floor(Math.min(RADIUS, ...fits)));
}

/** One or two profiles over the same axes (Figma shows six). */
export function RadarChart({
  data,
  series,
  xKey = 'x',
  legend = true,
  label,
  height = 320,
  valueFormatter,
  animate,
  className = '',
}: RadarChartProps) {
  const isAnimationActive = useChartAnimation(animate);
  const [width, setWidth] = useChartWidth();
  const radius = fitRadius(
    width,
    data.map((row) => String(row[xKey])),
  );
  return (
    <Chart
      label={label}
      height={height}
      className={`${outerRing} ${className}`}
      onResize={setWidth}
      legend={legend && <ChartLegend items={legendItems(series, 'square')} />}
      fallback={
        <ChartDataTable caption={label} data={data} xKey={xKey} series={series} format={valueFormatter as never} />
      }
    >
      <RRadarChart data={data} outerRadius={radius}>
        <PolarGrid gridType="polygon" stroke="var(--border-color-secondary)" />
        <PolarAngleAxis dataKey={xKey} tick={{ ...axisTick, fontWeight: 500 }} />
        <PolarRadiusAxis tick={false} axisLine={false} tickCount={5} domain={[0, 'auto']} />
        <Tooltip {...tooltipProps} cursor={false} content={<ChartTooltip formatter={valueFormatter as never} />} />
        {series.map((s, i) => {
          const color = s.color ?? seriesColor(i);
          return (
            <Radar
              key={s.key}
              dataKey={s.key}
              name={s.name}
              stroke={color}
              strokeWidth={2}
              fill={color}
              fillOpacity={0.16}
              dot={{ r: 4, fill: color, fillOpacity: 1, stroke: 'var(--background-color-primary)', strokeWidth: 2 }}
              activeDot={{ r: 5, fill: color, stroke: 'var(--background-color-primary)', strokeWidth: 2 }}
              isAnimationActive={isAnimationActive}
            />
          );
        })}
      </RRadarChart>
    </Chart>
  );
}
