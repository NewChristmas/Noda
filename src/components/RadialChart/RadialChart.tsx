import { PolarAngleAxis, RadialBar, RadialBarChart as RRadialBarChart } from 'recharts';
import { useMessages } from '../LocaleProvider/useMessages';
import { Chart, ChartDataTable, seriesColor, useChartAnimation } from '../Chart/Chart';
import { ShareLegend } from '../PieChart/PieChart';

export interface RadialRing {
  name: string;
  /** Progress, 0 to 100. */
  value: number;
  /** CSS color. Defaults to `seriesColor(index)`. */
  color?: string;
}

export type RadialChartSize = 'md' | 'lg';

export interface RadialChartProps {
  /** Figma "Type": one ring is single (value in the centre), two or three are multi, first is the outermost. */
  data: RadialRing[];
  /** Figma "Size": md 160 px, lg 220 px. */
  size?: RadialChartSize;
  /** Figma "Legend": name and percentage per ring. Default true. */
  legend?: boolean;
  /** Figma "Gauge": half circle, opening at the bottom. */
  gauge?: boolean;
  /** Ring thickness in px; overrides the size default (the Radial Chart Card "solid" variant uses 36). */
  thickness?: number;
  /** Caption under the centre value of a single ring. Default "of limit". */
  centerLabel?: string;
  /** Accessible name; state every ring ("Groceries limit 72% used"). */
  label: string;
  animate?: boolean;
  className?: string;
}

const diameter: Record<RadialChartSize, number> = { md: 160, lg: 220 };
const thicknessBySize = { single: { md: 14, lg: 18 }, multi: { md: 10, lg: 14 } };
const gap = 4;

/** Progress toward a goal as rings, from 12 o'clock clockwise. */
export function RadialChart({
  data,
  size = 'md',
  legend = true,
  gauge = false,
  thickness,
  centerLabel: centerLabelProp,
  label,
  animate,
  className = '',
}: RadialChartProps) {
  const t = useMessages();
  const centerLabel = centerLabelProp ?? t('radialChart.ofLimit');
  const isAnimationActive = useChartAnimation(animate);
  const d = diameter[size];
  const ring = thickness ?? thicknessBySize[data.length > 1 ? 'multi' : 'single'][size];
  const r = d / 2;
  const height = gauge ? r : d;
  // Recharts puts the first row innermost; the first ring is the outermost in Figma.
  const rows = data.map((x, i) => ({ ...x, fill: x.color ?? seriesColor(i) })).reverse();
  const single = data.length === 1;
  return (
    <div className={`flex flex-wrap items-center gap-24 ${className}`}>
      <div className="relative shrink-0" style={{ width: d }}>
        <Chart
          label={label}
          height={height}
          fallback={
            <ChartDataTable
              caption={label}
              data={data as unknown as Record<string, unknown>[]}
              xKey="name"
              xLabel={t('radialChart.ring')}
              series={[{ key: 'value', name: t('radialChart.used') }]}
            />
          }
        >
          <RRadialBarChart
            data={rows}
            cx={r}
            cy={r}
            innerRadius={r - data.length * (ring + gap) + gap}
            outerRadius={r}
            barSize={ring}
            startAngle={gauge ? 180 : 90}
            endAngle={gauge ? 0 : -270}
            margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} axisLine={false} />
            <RadialBar
              dataKey="value"
              background={{ fill: 'var(--background-color-secondary)' }}
              isAnimationActive={isAnimationActive}
            />
          </RRadialBarChart>
        </Chart>
        {single && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 flex flex-col items-center justify-center"
            style={gauge ? { bottom: 0, height: r * 0.6 } : { top: 0, height: d }}
          >
            <span className={`font-heading text-primary ${size === 'lg' ? 'text-h4' : 'text-h5'}`}>
              {data[0].value}%
            </span>
            <span className={`text-secondary ${size === 'lg' ? 'text-p3' : 'text-c2'}`}>{centerLabel}</span>
          </div>
        )}
      </div>
      {legend && (
        <ShareLegend
          items={data.map((x, i) => ({ name: x.name, color: x.color ?? seriesColor(i), share: `${x.value}%` }))}
        />
      )}
    </div>
  );
}
