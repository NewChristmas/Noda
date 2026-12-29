import { createContext, use, useId, Children, type HTMLAttributes, type ReactNode } from 'react';
import { smoothPath } from '../../utils/smoothPath';
import { useTight } from '../../utils/useTight';
import { NumberValue, type NumberValueProps } from '../NumberValue/NumberValue';

export type KpiVariant = 'default' | 'plain';
export type KpiChart = 'none' | 'sparkline' | 'area' | 'progress';
export type KpiStatus = 'neutral' | 'success' | 'warning' | 'danger';
export type KpiGroupOrientation = 'horizontal' | 'vertical';

// Inside a group KPIs lose their card surface.
const InGroup = createContext(false);

const tones: Record<KpiStatus, { text: string; bg: string }> = {
  neutral: { text: 'text-(color:--color-chart-series-1)', bg: 'bg-(--color-chart-series-1)' },
  success: { text: 'text-status-success', bg: 'bg-status-success' },
  warning: { text: 'text-status-warning', bg: 'bg-status-warning' },
  danger: { text: 'text-status-danger', bg: 'bg-status-danger' },
};

export interface KpiProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>,
    Pick<NumberValueProps, 'locale' | 'formatOptions' | 'minimumFractionDigits' | 'signDisplay'> {
  /** Figma "Variant": `default` is a card, `plain` has no surface (the default inside a `KpiGroup`). */
  variant?: KpiVariant;
  /** Figma "Chart". */
  chart?: KpiChart;
  /** Points of the `sparkline` and `area` chart. */
  chartData?: number[];
  /** Fill of the `progress` chart, 0 to 100. */
  progressValue?: number;
  title: ReactNode;
  /** Figma "Value": formatted by Number Value (lg). */
  value: number;
  /** Figma "Trend": a TrendChip. */
  trend?: ReactNode;
  /** Figma "Period", e.g. "vs last month". */
  period?: ReactNode;
  /** Figma "Status": colors the chart. */
  status?: KpiStatus;
  /** Figma "Icon": use `Kpi.Icon`. */
  icon?: ReactNode;
  /** Figma "Actions": use `Kpi.Actions` with a menu button. */
  actions?: ReactNode;
  /** Figma "Footer action": use `Kpi.Footer` with a Link. */
  footer?: ReactNode;
}

function path(data: number[], w: number, h: number) {
  const min = Math.min(...data),
    span = Math.max(...data) - min || 1;
  return smoothPath(data.map((v, i) => [(i / (data.length - 1)) * w, h - 1 - ((v - min) / span) * (h - 2)] as const));
}

/** The chart is decoration: the numbers and the trend text carry the meaning. */
function Chart({
  chart,
  data = [],
  progress = 0,
  status,
}: {
  chart: KpiChart;
  data: number[];
  progress: number;
  status: KpiStatus;
}) {
  const tone = tones[status];
  const fill = useId();
  if (chart === 'progress')
    return (
      <div aria-hidden className="h-4 w-full overflow-hidden rounded-(--shape-kpi-progress) bg-fill-secondary">
        <div
          className={`h-full rounded-(--shape-kpi-progress-fill) transition-[width] duration-(--duration-slower) ease-standard motion-reduce:transition-none ${tone.bg}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    );
  if (data.length < 2) return null;
  const area = chart === 'area';
  const [w, h] = area ? [240, 44] : [60, 28];
  const line = path(data, w, h);
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className={`overflow-visible ${tone.text} ${area ? 'h-44 w-full' : 'ml-auto h-28 w-60 max-w-full shrink-0'}`}
    >
      {area && (
        <>
          {/* The same fill as in Area Chart: 24% at the top, nothing at the bottom. */}
          <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity=".24" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <path d={`${line}L${w} ${h}L0 ${h}Z`} fill={`url(#${fill})`} />
        </>
      )}
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** One key metric: title, value, trend and an optional chart. A group named by its title. */
export function Kpi({
  variant,
  chart = 'none',
  chartData,
  progressValue = 0,
  title,
  value,
  trend,
  period,
  status = 'neutral',
  icon,
  actions,
  footer,
  locale,
  formatOptions,
  minimumFractionDigits,
  signDisplay,
  className = '',
  ...props
}: KpiProps) {
  const id = useId();
  const v = variant ?? (use(InGroup) ? 'plain' : 'default');
  return (
    <div
      role="group"
      aria-labelledby={id}
      {...props}
      className={`flex min-w-0 flex-col gap-8 ${v === 'default' ? 'w-280 max-w-full rounded-(--shape-kpi-container) border border-secondary bg-primary p-16' : ''} ${className}`}
    >
      <div className="flex items-center gap-8">
        {icon}
        <span id={id} className="min-w-0 flex-1 text-p3 text-secondary">
          {title}
        </span>
        {actions}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-8">
        <NumberValue
          size="lg"
          animated
          value={value}
          locale={locale}
          formatOptions={formatOptions}
          minimumFractionDigits={minimumFractionDigits}
          signDisplay={signDisplay}
        />
        {chart === 'sparkline' && <Chart chart={chart} data={chartData ?? []} progress={0} status={status} />}
      </div>
      {(chart === 'area' || chart === 'progress') && (
        <Chart chart={chart} data={chartData ?? []} progress={progressValue} status={status} />
      )}
      {(trend || period) && (
        // At the bottom, so that the trends of a row of cards stand on one line.
        <div className="mt-auto flex items-center gap-8 text-p3 text-secondary">
          {trend}
          {period}
        </div>
      )}
      {footer}
    </div>
  );
}

/** Figma "Icon": a 32 px box. */
Kpi.Icon = function KpiIcon({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      aria-hidden
      {...props}
      className={`flex size-32 shrink-0 items-center justify-center rounded-(--shape-kpi-icon-box) bg-fill-secondary text-icon-primary [&_svg]:size-16 ${className}`}
    />
  );
};
Kpi.Actions = function KpiActions({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={`-my-4 -mr-4 flex shrink-0 ${className}`} />;
};
Kpi.Footer = function KpiFooter({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={`mt-4 border-t border-secondary pt-8 text-p2 ${className}`} />;
};

export interface KpiGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma "Group Orientation". A horizontal group turns vertical when its KPIs have less than 144 px each. */
  orientation?: KpiGroupOrientation;
}

/** Several KPIs in one surface with dividers. Children: `Kpi`. */
export function KpiGroup({ orientation = 'horizontal', className = '', children, ...props }: KpiGroupProps) {
  const [row, room] = useTight<HTMLDivElement>(`${orientation} ${Children.count(children)}`);
  const h = orientation === 'horizontal' && room === undefined;
  return (
    <InGroup value>
      <div
        ref={row}
        role="list"
        {...props}
        className={`flex rounded-(--shape-kpi-group-container) border border-secondary bg-primary p-24 gap-24 ${h ? 'flex-row [&>*+*]:border-l [&>*+*]:pl-24' : `${orientation === 'vertical' ? 'w-280' : ''} max-w-full flex-col [&>*+*]:border-t [&>*+*]:pt-24`} [&>*+*]:border-secondary ${className}`}
      >
        {Children.map(children, (c) => (
          <div role="listitem" className={h ? 'min-w-144 flex-1' : ''}>
            {c}
          </div>
        ))}
      </div>
    </InGroup>
  );
}
