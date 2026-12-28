import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useMessages } from '../LocaleProvider/useMessages';
import { ChartCard, ChartCardTiles, type ChartCardProps } from '../ChartCard/ChartCard';
import { ScrollShadow } from '../ScrollShadow/ScrollShadow';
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
const CELL = 10;
const CELL_GAP = 2;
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
  // On a phone the year is wider than the card and scrolls; it opens on the latest weeks.
  const year = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useLayoutEffect(() => {
    const scroller = year.current?.parentElement;
    if (!scroller) return;
    const toLatest = () => {
      const end = scroller.scrollWidth - scroller.clientWidth;
      setScrolls(end > 1);
      scroller.scrollLeft = getComputedStyle(scroller).direction === 'rtl' ? -end : end;
    };
    toLatest();
    const observer = new ResizeObserver(toLatest);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, []);
  return (
    <ChartCard {...props} className={`w-672 ${className}`}>
      <ChartCardTiles layout="value-first" tiles={stats.map((s) => ({ ...s, color: false as const }))} />
      <div className="flex flex-wrap items-center justify-between gap-12">
        <span className="text-p2 font-medium text-secondary">{sectionLabel}</span>
        <div className="w-240 max-w-full">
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
      <ScrollShadow
        orientation="horizontal"
        role={scrolls ? 'group' : undefined}
        aria-label={scrolls ? gridLabel : undefined}
        tabIndex={scrolls ? 0 : -1}
        className="rounded-4 outline-none [scrollbar-width:none] focus-visible:focus-ring"
      >
        <div
          ref={year}
          className="flex flex-col gap-12"
          style={{ minWidth: weeks.length * (CELL + CELL_GAP) - CELL_GAP }}
        >
          <div role="img" aria-label={gridLabel} className="flex justify-between">
            {weeks.map((w, i) => (
              <div key={i} className="grid gap-2">
                {w.map((l, d) => (
                  <span
                    key={d}
                    className="size-10 forced-color-adjust-none rounded-(--shape-contributions-card-cell) bg-primary"
                  >
                    {l > 0 && (
                      <span
                        className="block size-full rounded-[inherit]"
                        style={{
                          background: `color-mix(in srgb, var(--color-chart-series-4) ${alpha[l]}%, transparent)`,
                        }}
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
        </div>
      </ScrollShadow>
    </ChartCard>
  );
}
