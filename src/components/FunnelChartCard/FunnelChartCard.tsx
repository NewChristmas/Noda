import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { ChartDataTable, seriesColor } from '../Chart/Chart';
import { ChartCard, ChartCardTiles, type ChartCardProps } from '../ChartCard/ChartCard';

export interface FunnelStep {
  name: string;
  value: number;
  /** CSS color. Defaults to the Figma funnel order (teal, blue, indigo, pink). */
  color?: string;
}

export type FunnelShape = 'eased' | 'sharp';

export interface FunnelChartCardProps extends Omit<ChartCardProps, 'children'> {
  /** Steps in order; each segment's height is its value against the first. */
  steps: FunnelStep[];
  /** Figma "Shape": eased curves with soft halos, or sharp straight edges. Default `eased`. */
  shape?: FunnelShape;
  /** Figma "Mono": one neutral colour for every step. */
  mono?: boolean;
  /** Figma "Tiles": defaults to name and value per step. */
  tiles?: { label: string; value: string }[];
  /** Accessible name of the funnel. */
  chartLabel: string;
}

const W = 640;
const H = 160;
const defaults = [2, 0, 3, 5].map(seriesColor);

/** Conversion funnel in a Chart Card. */
export function FunnelChartCard({
  steps,
  shape = 'eased',
  mono = false,
  tiles,
  chartLabel,
  style,
  ...card
}: FunnelChartCardProps) {
  const t = useMessages();
  const locale = useAppLocale() ?? 'en';
  const n = steps.length;
  const w = W / n;
  const hs = steps.map((s) => (s.value / steps[0].value) * (H - 12));
  const pct = (s: FunnelStep) => `${Math.round((s.value / steps[0].value) * 100)}%`;
  const fill = (i: number) => (mono ? 'var(--background-color-inverse)' : (steps[i].color ?? defaults[i % 4]));
  // One closed path per step: top edge left to right, bottom edge back. Eased steps stay flat, then curve to the next height.
  const path = (i: number) => {
    const x0 = i * w;
    const x1 = x0 + w;
    const c = H / 2;
    const a = hs[i] / 2;
    const b = (hs[i + 1] ?? hs[i]) / 2;
    const edge = (s: 1 | -1) =>
      shape === 'eased'
        ? `${x0 + w * 0.5},${c - s * a} C${x0 + w * 0.8},${c - s * a} ${x0 + w * 0.7},${c - s * b} ${x1},${c - s * b}`
        : `${x1},${c - s * b}`;
    const back =
      shape === 'eased'
        ? `${x1},${c + b} C${x0 + w * 0.7},${c + b} ${x0 + w * 0.8},${c + a} ${x0 + w * 0.5},${c + a} L${x0},${c + a}`
        : `${x1},${c + b} L${x0},${c + a}`;
    return `M${x0},${c - a} L${edge(1)} L${back} Z`;
  };
  const rows = steps.map((s) => ({ name: s.name, value: s.value, share: pct(s) }));
  return (
    <ChartCard {...card} style={{ width: 672, ...style }}>
      <div className="relative w-full" style={{ height: H }}>
        <svg
          role="img"
          aria-label={chartLabel}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-hidden"
        >
          {shape === 'eased' &&
            [24, 12].map((sw, k) => (
              <g key={sw} fill="none" strokeWidth={sw} strokeLinejoin="round" opacity={k ? 0.16 : 0.1}>
                {steps.map((_, i) => (
                  <path key={i} d={path(i)} stroke={fill(i)} vectorEffect="non-scaling-stroke" />
                ))}
              </g>
            ))}
          {steps.map((_, i) => (
            <path key={i} d={path(i)} fill={fill(i)} />
          ))}
          {steps.slice(1).map((_, i) => (
            <line
              key={i}
              x1={(i + 1) * w}
              x2={(i + 1) * w}
              y1={0}
              y2={H}
              stroke="var(--background-color-secondary)"
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        {steps.map((s, i) => (
          <span
            key={i}
            aria-hidden
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary px-6 text-c2 font-medium text-primary shadow-1"
            style={{ left: `${((i + 0.5) / n) * 100}%` }}
          >
            {pct(s)}
          </span>
        ))}
        <ChartDataTable
          caption={chartLabel}
          data={rows}
          xKey="name"
          xLabel={t('funnelChart.step')}
          series={[
            { key: 'value', name: t('funnelChart.value') },
            { key: 'share', name: t('funnelChart.share') },
          ]}
        />
      </div>
      <ChartCardTiles
        tiles={(tiles ?? steps.map((s) => ({ label: s.name, value: s.value.toLocaleString(locale) }))).map((x, i) => ({
          ...x,
          color: fill(i),
        }))}
      />
    </ChartCard>
  );
}
