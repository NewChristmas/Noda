import { Bar, BarChart as RBarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';
import {
  BAR_GAP,
  Chart,
  ChartDataTable,
  ChartLegend,
  DimmedBar,
  axisTick,
  fitBarSize,
  fitLabels,
  chartMargin,
  gridProps,
  legendItems,
  seriesColor,
  tooltipProps,
  xAxisProps,
  valueAxisWidth,
  yAxisProps,
  useChartAnimation,
  useChartWidth,
  useCompactFormat,
  type CartesianChartProps,
} from '../Chart/Chart';
import { ChartTooltip } from '../ChartTooltip/ChartTooltip';

export type BarChartLayout = 'single' | 'grouped' | 'stacked';
export type BarChartOrientation = 'vertical' | 'horizontal';

export interface BarChartProps extends CartesianChartProps {
  /** Figma "Type": `single` draws the first series only, `grouped` puts series side by side, `stacked` on top of each other. Default `grouped`. */
  layout?: BarChartLayout;
  /** Figma "Orientation": `vertical` bars (default) or `horizontal` for long category names. */
  orientation?: BarChartOrientation;
}

const ROW = 32;
const gap = 'var(--background-color-primary)';

/** Compares amounts across categories or periods. Bars start at zero; hovering a category dims the other bars to 40%. */
export function BarChart({
  data,
  series: all,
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
  layout = 'grouped',
  orientation = 'vertical',
}: BarChartProps) {
  const isAnimationActive = useChartAnimation(animate);
  const series = layout === 'single' ? all.slice(0, 1) : all;
  const stacked = layout === 'stacked';
  const horizontal = orientation === 'horizontal';
  const last = series.length - 1;
  const compact = useCompactFormat();
  const tick = tickFormatter ?? compact;
  const [width, setWidth] = useChartWidth();
  const axisWidth = valueAxisWidth(
    data,
    series.map((s) => s.key),
    tick,
    stacked,
  );
  const plotWidth = width - axisWidth - chartMargin.right;
  const perCategory = stacked ? 1 : series.length;
  const maxBar = perCategory > 1 ? 10 : 20;
  // Horizontal bars have a row of a fixed height. Vertical ones share the width, so on a phone they get thinner.
  const barSize = horizontal ? maxBar : fitBarSize(plotWidth, data.length, perCategory, maxBar);
  return (
    <Chart
      label={label}
      height={height ?? (horizontal ? data.length * ROW + 32 : 240)}
      className={className}
      onResize={setWidth}
      legend={legend && <ChartLegend items={legendItems(series, 'square')} />}
      fallback={
        <ChartDataTable caption={label} data={data} xKey={xKey} series={series} format={valueFormatter as never} />
      }
    >
      <RBarChart
        data={data}
        layout={horizontal ? 'vertical' : 'horizontal'}
        margin={chartMargin}
        barCategoryGap={horizontal ? 8 : '30%'}
        barGap={BAR_GAP}
        barSize={barSize}
      >
        {grid && <CartesianGrid {...gridProps} vertical={horizontal} horizontal={!horizontal} />}
        {horizontal ? (
          <>
            <XAxis {...yAxisProps} type="number" tickFormatter={tick} height={24} tickMargin={4} />
            <YAxis
              dataKey={xKey}
              type="category"
              tickLine={false}
              axisLine={xAxisProps.axisLine}
              tick={axisTick}
              width={88}
              tickMargin={8}
            />
          </>
        ) : (
          <>
            <XAxis
              {...xAxisProps}
              dataKey={xKey}
              ticks={fitLabels(
                plotWidth / data.length,
                data.map((row) => row[xKey]),
              )}
            />
            <YAxis {...yAxisProps} width={axisWidth} tickFormatter={tick} />
          </>
        )}
        <Tooltip
          {...tooltipProps}
          cursor={false}
          defaultIndex={activeIndex}
          content={<ChartTooltip formatter={valueFormatter as never} labelFormatter={labelFormatter} />}
        />
        {series.map((s, i) => {
          // Radius 4 at the data end only: every bar when grouped, the top segment when stacked. Stacked segments get a 2 px gap from a surface-colored stroke.
          const round = !stacked || i === last;
          const radius = round ? (horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]) : 0;
          const color = s.color ?? seriesColor(layout === 'single' ? 0 : all.indexOf(s));
          return (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.name}
              fill={color}
              stackId={stacked ? 'a' : undefined}
              stroke={stacked ? gap : undefined}
              strokeWidth={stacked ? 1 : undefined}
              radius={radius as never}
              shape={<DimmedBar xKey={xKey} />}
              isAnimationActive={isAnimationActive}
            />
          );
        })}
      </RBarChart>
    </Chart>
  );
}
