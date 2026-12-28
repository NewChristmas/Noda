import { Bar, CartesianGrid, ComposedChart as RComposedChart, Line, Tooltip, XAxis, YAxis } from 'recharts';
import {
  Chart,
  ChartDataTable,
  ChartLegend,
  DimmedBar,
  activeDot,
  chartMargin,
  fitBarSize,
  fitLabels,
  gridProps,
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

export interface ComposedChartProps extends Omit<CartesianChartProps, 'series'> {
  /** Figma "Bars" (series 1): drawn as bars, 20 px wide, thinner when the chart is narrow. */
  bar: { key: string; name: string; color?: string };
  /** Figma "Line" (series 2): drawn over the bars through their centres. */
  line: { key: string; name: string; color?: string };
}

/** Bars and a line on one shared y-axis: two measures of the same unit, e.g. spending (bars) against income (line). Never a second scale. */
export function ComposedChart({
  data,
  bar,
  line,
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
}: ComposedChartProps) {
  const isAnimationActive = useChartAnimation(animate);
  const compact = useCompactFormat();
  const tick = tickFormatter ?? compact;
  const [width, setWidth] = useChartWidth();
  const axisWidth = valueAxisWidth(data, [bar.key, line.key], tick);
  const plotWidth = width - axisWidth - chartMargin.right;
  const barSize = fitBarSize(plotWidth, data.length, 1, 20);
  const barColor = bar.color ?? seriesColor(0);
  const lineColor = line.color ?? seriesColor(1);
  return (
    <Chart
      label={label}
      height={height}
      className={className}
      onResize={setWidth}
      legend={
        legend && (
          <ChartLegend
            items={[
              { name: bar.name, color: barColor, marker: 'square' },
              { name: line.name, color: lineColor },
            ]}
          />
        )
      }
      fallback={
        <ChartDataTable caption={label} data={data} xKey={xKey} series={[bar, line]} format={valueFormatter as never} />
      }
    >
      <RComposedChart data={data} margin={chartMargin} barSize={barSize} barCategoryGap="30%">
        {grid && <CartesianGrid {...gridProps} />}
        <XAxis
          {...xAxisProps}
          dataKey={xKey}
          ticks={fitLabels(
            plotWidth / data.length,
            data.map((row) => row[xKey]),
          )}
        />
        <YAxis {...yAxisProps} width={axisWidth} tickFormatter={tick} />
        <Tooltip
          {...tooltipProps}
          cursor={false}
          defaultIndex={activeIndex}
          content={<ChartTooltip formatter={valueFormatter as never} labelFormatter={labelFormatter} />}
        />
        <Bar
          dataKey={bar.key}
          name={bar.name}
          fill={barColor}
          radius={[4, 4, 0, 0]}
          shape={<DimmedBar xKey={xKey} />}
          isAnimationActive={isAnimationActive}
        />
        <Line
          dataKey={line.key}
          name={line.name}
          type="monotone"
          stroke={lineColor}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          dot={false}
          activeDot={activeDot(lineColor)}
          isAnimationActive={isAnimationActive}
        />
      </RComposedChart>
    </Chart>
  );
}
