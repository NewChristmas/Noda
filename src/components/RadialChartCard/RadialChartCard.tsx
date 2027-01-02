import { useMessages } from '../LocaleProvider/useMessages';
import { ChartCard, ChartCardTiles, type ChartCardProps } from '../ChartCard/ChartCard';
import { RadialChart, type RadialRing } from '../RadialChart/RadialChart';
import { seriesColor } from '../Chart/Chart';

export type RadialChartCardVariant = 'rings' | 'gauge' | 'solid';

export interface RadialChartCardProps extends Omit<ChartCardProps, 'children'> {
  /** Figma "Variant": rings (up to three), gauge (half circle) or solid (one thick ring). Default `rings`. */
  variant?: RadialChartCardVariant;
  /** One ring for gauge and solid, up to three for rings; the first is the outermost. */
  data: RadialRing[];
  /** Figma "Tiles": defaults to name and percent per ring. */
  tiles?: { label: string; value: string }[];
  /** Caption under the centre value of a single ring. Default "of goal". */
  centerLabel?: string;
  /** Accessible name of the chart; state every ring. */
  chartLabel: string;
}

/** Radial Chart in a Chart Card, with one tile per ring. */
export function RadialChartCard({
  variant = 'rings',
  data,
  tiles,
  centerLabel: centerLabelProp,
  chartLabel,
  style,
  ...card
}: RadialChartCardProps) {
  const t = useMessages();
  const centerLabel = centerLabelProp ?? t('radialChart.ofGoal');
  const drawn = variant === 'rings' ? data : data.slice(0, 1);
  const shown = tiles ?? data.map((r) => ({ label: r.name, value: `${r.value}%` }));
  return (
    <ChartCard {...card} style={{ width: 448, ...style }}>
      {/* The track is bg/primary: the card surface is bg/secondary. */}
      <RadialChart
        className="justify-center [&_.recharts-radial-bar-background-sector]:fill-(--background-color-primary)"
        data={drawn}
        size="lg"
        legend={false}
        gauge={variant === 'gauge'}
        thickness={variant === 'solid' ? 36 : undefined}
        centerLabel={centerLabel}
        label={chartLabel}
      />
      {/* A tile without a ring, such as the goal, has no mark: its color would not be in the chart. */}
      <ChartCardTiles
        tiles={shown.map((x, i) => ({ ...x, color: drawn[i] ? (drawn[i].color ?? seriesColor(i)) : false }))}
      />
    </ChartCard>
  );
}
