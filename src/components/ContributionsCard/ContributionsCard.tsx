import { useState, type ReactNode } from 'react';
import { useMessages } from '../LocaleProvider/useMessages';
import { ChartCard, ChartCardTiles, type ChartCardProps } from '../ChartCard/ChartCard';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl';

export type ContributionLevel = 0 | 1 | 2 | 3 | 4;
export interface ContributionsPeriod {
  id: string;
  label: ReactNode;
}

export interface ContributionsCardProps
  extends Omit<ChartCardProps, 'children' | 'ranges' | 'range' | 'defaultRange' | 'onRangeChange' | 'rangeLabel'> {
  /** Figma "Stats": tiles under the header, value first. */
  stats: { label: ReactNode; value: ReactNode }[];
  /** One array per week, seven levels (0 to 4) each. */
  weeks: ContributionLevel[][];
  /** Labels under the grid, spread evenly. */
  months?: string[];
  /** Figma "Period": id of the selected segment. */
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: (id: string) => void;
  periods?: ContributionsPeriod[];
  /** Label left of the switch. Default "Activity". */
  sectionLabel?: ReactNode;
  /** Accessible name of the grid, which is one image for screen readers. */
  gridLabel?: string;
}

const defaultPeriods = [
  { id: 'weekly', label: 'contributionsCard.weekly' },
  { id: 'monthly', label: 'contributionsCard.monthly' },
  { id: 'yearly', label: 'contributionsCard.yearly' },
] as const;
const alpha = [0, 30, 50, 75, 100];

/** Year of daily activity as a grid, with stats and a period switch. */
export function ContributionsCard({
  stats,
  weeks,
  months = [],
  period,
  defaultPeriod,
  onPeriodChange,
  periods: periodsProp,
  sectionLabel: sectionLabelProp,
  gridLabel: gridLabelProp,
  className = '',
  ...props
}: ContributionsCardProps) {
  const t = useMessages();
  const periods = periodsProp ?? defaultPeriods.map((p) => ({ ...p, label: t(p.label) }));
  const sectionLabel = sectionLabelProp === undefined ? t('contributionsCard.activity') : sectionLabelProp;
  const gridLabel = gridLabelProp ?? t('contributionsCard.grid');
  const [inner, setInner] = useState(defaultPeriod ?? periods[0].id);
  return (
    <ChartCard {...props} className={`w-672 ${className}`}>
      <ChartCardTiles layout="value-first" tiles={stats.map((s) => ({ ...s, color: false as const }))} />
      <div className="flex items-center justify-between gap-12">
        <span className="text-p2 font-medium text-secondary">{sectionLabel}</span>
        <div className="w-240 shrink-0">
          <SegmentedControl
            size="sm"
            variant="ghost"
            aria-label={t('common.period')}
            selectedKey={period ?? inner}
            onSelectionChange={(k) => {
              setInner(String(k));
              onPeriodChange?.(String(k));
            }}
          >
            {periods.map((p) => (
              <SegmentedControl.Item key={p.id} value={p.id}>
                {p.label}
              </SegmentedControl.Item>
            ))}
          </SegmentedControl>
        </div>
      </div>
      <div role="img" aria-label={gridLabel} className="flex justify-between">
        {weeks.map((w, i) => (
          <div key={i} className="grid gap-2">
            {w.map((l, d) => (
              <span key={d} className="size-10 rounded-(--shape-contributions-card-cell) bg-primary">
                {l > 0 && (
                  <span
                    className="block size-full rounded-[inherit]"
                    style={{ background: `color-mix(in srgb, var(--color-chart-series-4) ${alpha[l]}%, transparent)` }}
                  />
                )}
              </span>
            ))}
          </div>
        ))}
      </div>
      {months.length > 0 && (
        <div aria-hidden className="flex justify-between text-p3 text-secondary">
          {months.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      )}
    </ChartCard>
  );
}
