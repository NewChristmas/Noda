import {
  CartesianGrid,
  Line,
  LineChart as RLineChart,
  AreaChart as RAreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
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
import { useChartMarks, type ChartMarksProps } from '../Chart/ChartMarks';
import { ChartTooltip } from '../ChartTooltip/ChartTooltip';

export interface LineChartProps extends CartesianChartProps, ChartMarksProps {}

/** Change over time for one to three series on one y-axis (y starts at zero). */
export function LineChart({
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
  minMax,
  referenceLine,
  animate,
  className,
}: LineChartProps) {
  const isAnimationActive = useChartAnimation(animate);
  const compact = useCompactFormat();
  const tick = tickFormatter ?? compact;
  const [width, setWidth] = useChartWidth();
  const { marks, description, margin, axisData } = useChartMarks({
    data,
    series,
    xKey,
    minMax,
    referenceLine,
    valueFormatter,
    labelFormatter,
    isAnimationActive,
  });
  const axisWidth = valueAxisWidth(
    axisData,
    series.map((s) => s.key),
    tick,
  );
  // The first point is on the axis and the last one on the right edge.
  const step = (width - axisWidth - chartMargin.right) / Math.max(1, data.length - 1);
  return (
    <Chart
      label={label}
      description={description}
      height={height}
      className={className}
      onResize={setWidth}
      legend={legend && <ChartLegend items={legendItems(series)} />}
      fallback={
        <ChartDataTable caption={label} data={data} xKey={xKey} series={series} format={valueFormatter as never} />
      }
    >
      <RLineChart data={data} margin={margin}>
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
            <Line
              key={s.key}
              dataKey={s.key}
              name={s.name}
              type="monotone"
              stroke={color}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={s.strokeDasharray}
              dot={false}
              activeDot={activeDot(color)}
              isAnimationActive={isAnimationActive}
            />
          );
        })}
        {marks}
      </RLineChart>
    </Chart>
  );
}

export type SparklineType = 'line' | 'area';
export type SparklineTrend = 'up' | 'down' | 'neutral';

const trendColor: Record<SparklineTrend, string> = {
  up: 'var(--text-color-status-success)',
  down: 'var(--text-color-status-danger)',
  neutral: seriesColor(0),
};

export interface SparklineProps {
  /** Points, oldest first. */
  data: number[];
  /** Figma "Type". */
  type?: SparklineType;
  /** Figma "Trend": green up, red down, sky neutral. */
  trend?: SparklineTrend;
  /** Accessible summary ("Up 12% over 30 days"). Without it the sparkline is decoration (`aria-hidden`): put the numbers in text next to it. */
  label?: string;
  animate?: boolean;
  /** Size it with width/height classes. Default 120 × 40. */
  className?: string;
}

/** Tiny trend line or area for KPIs and tables: no axes, grid, legend or tooltip. */
export function Sparkline({
  data,
  type = 'line',
  trend = 'neutral',
  label,
  animate,
  className = 'h-40 w-120',
}: SparklineProps) {
  const isAnimationActive = useChartAnimation(animate);
  const color = trendColor[trend];
  const rows = data.map((v, i) => ({ i, v }));
  // No tooltip to walk through, so no stop for the keyboard either.
  const common = { data: rows, accessibilityLayer: false, margin: { top: 2, right: 2, bottom: 2, left: 2 } };
  const domain = ['dataMin', 'dataMax'] as [string, string];
  const props = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  return (
    <div {...props} className={className}>
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 120, height: 40 }}>
        {type === 'area' ? (
          <RAreaChart {...common}>
            <YAxis hide domain={domain} />
            <Area
              dataKey="v"
              type="monotone"
              stroke={color}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill={color}
              fillOpacity={0.16}
              isAnimationActive={isAnimationActive}
            />
          </RAreaChart>
        ) : (
          <RLineChart {...common}>
            <YAxis hide domain={domain} />
            <Line
              dataKey="v"
              type="monotone"
              stroke={color}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              dot={false}
              isAnimationActive={isAnimationActive}
            />
          </RLineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
