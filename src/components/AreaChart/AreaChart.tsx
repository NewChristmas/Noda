import { useId } from 'react';
import { Area, AreaChart as RAreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';
import {
  Chart,
  ChartDataTable,
  ChartLegend,
  activeDot,
  chartMargin,
  fitLabels,
  gridProps,
  legendItems,
  seriesColor,
  tooltipProps,
  useChartAnimation,
  useChartWidth,
  useCompactFormat,
  xAxisProps,
  valueAxisWidth,
  yAxisProps,
  type CartesianChartProps,
} from '../Chart/Chart';
import { ChartTooltip } from '../ChartTooltip/ChartTooltip';

export type AreaChartProps = CartesianChartProps;

/** A line with a soft fill: volume over time on one y-axis (y starts at zero). Use one or two series; the first is drawn at the back. */
export function AreaChart({
  data,
  series,
  xKey = 'x',
  activeIndex,
  legend = true,
  grid = true,
  label,
  height,
  valueFormatter,
  labelFormatter,
  tickFormatter,
  animate,
  className,
}: AreaChartProps) {
  const isAnimationActive = useChartAnimation(animate);
  const compact = useCompactFormat();
  const tick = tickFormatter ?? compact;
  const [width, setWidth] = useChartWidth();
  const axisWidth = valueAxisWidth(
    data,
    series.map((s) => s.key),
    tick,
  );
  // The first point is on the axis and the last one on the right edge.
  const step = (width - axisWidth - chartMargin.right) / Math.max(1, data.length - 1);
  const id = useId().replace(/:/g, '');
  // Figma: 24% fill for one series, 16% for several, fading to nothing at the baseline.
  const top = series.length === 1 ? 0.24 : 0.16;
  return (
    <Chart
      label={label}
      height={height}
      className={className}
      onResize={setWidth}
      legend={legend && <ChartLegend items={legendItems(series)} />}
      fallback={
        <ChartDataTable caption={label} data={data} xKey={xKey} series={series} format={valueFormatter as never} />
      }
    >
      <RAreaChart data={data} margin={chartMargin}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.key} id={`${id}-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color ?? seriesColor(i)} stopOpacity={top} />
              <stop offset="100%" stopColor={s.color ?? seriesColor(i)} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        {grid && <CartesianGrid {...gridProps} />}
        <XAxis
          {...xAxisProps}
          dataKey={xKey}
          ticks={fitLabels(
            step,
            data.map((row) => row[xKey]),
          )}
        />
        <YAxis {...yAxisProps} width={axisWidth} tickFormatter={tick} />
        <Tooltip
          {...tooltipProps}
          defaultIndex={activeIndex}
          content={<ChartTooltip formatter={valueFormatter as never} labelFormatter={labelFormatter} />}
        />
        {series.map((s, i) => {
          const color = s.color ?? seriesColor(i);
          return (
            <Area
              key={s.key}
              dataKey={s.key}
              name={s.name}
              type="monotone"
              stroke={color}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={s.strokeDasharray}
              fill={`url(#${id}-${i})`}
              activeDot={activeDot(color)}
              isAnimationActive={isAnimationActive}
            />
          );
        })}
      </RAreaChart>
    </Chart>
  );
}
