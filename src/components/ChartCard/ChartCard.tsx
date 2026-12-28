import { useId, type HTMLAttributes, type Key, type ReactNode } from 'react';
import { CalendarBlank } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { ListBoxItem } from '../ListBox/ListBox';
import { Select } from '../Select/Select';
import { TrendChip, type Trend } from '../TrendChip/TrendChip';

export type ChartCardTileLayout = 'label-first' | 'value-first';
export type ChartCardRange = string | { id: string; label: ReactNode };

export interface ChartCardTileProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
  /** Figma "Tile Layout". */
  layout?: ChartCardTileLayout;
  /** Figma "Label". */
  label: ReactNode;
  /** Figma "Value". */
  value: ReactNode;
  /** Figma "Swatch": a CSS color; `false` hides the swatch. Default `var(--color-chart-series-1)`. */
  color?: string | false;
}

/** Stat tile under a chart: swatch, label and value. The swatch is decorative, so the colour is never the only cue. */
export function ChartCardTile({
  layout = 'label-first',
  label,
  value,
  color = 'var(--color-chart-series-1)',
  className = '',
  ...props
}: ChartCardTileProps) {
  const labelRow = (
    <span className="flex max-w-full items-start gap-8 text-p2 text-secondary">
      {color !== false && (
        <span
          aria-hidden
          className="mt-[calc((1lh-10px)/2)] size-10 shrink-0 forced-color-adjust-none rounded-2"
          style={{ background: color }}
        />
      )}
      <span className="min-w-0 break-words">{label}</span>
    </span>
  );
  const valueEl = <span className="text-p2 font-medium text-primary tabular-nums">{value}</span>;
  return (
    <div
      {...props}
      className={`flex min-w-0 flex-col items-start gap-2 rounded-(--shape-chart-card-tile) bg-primary px-12 py-8 ${className}`}
    >
      {layout === 'label-first' ? (
        <>
          {labelRow}
          {valueEl}
        </>
      ) : (
        <>
          {valueEl}
          {labelRow}
        </>
      )}
    </div>
  );
}

export interface ChartCardTilesProps extends HTMLAttributes<HTMLDivElement> {
  /** One tile per series, in legend order; `color` defaults to `seriesColor` by position. */
  tiles: Pick<ChartCardTileProps, 'label' | 'value' | 'color' | 'className' | 'style'>[];
  layout?: ChartCardTileLayout;
}

// A tile needs about 112 px. While every tile has that, all of them share one row; in a narrower card they go two in a row,
// and an odd last tile takes a whole one. The difference is multiplied so that the basis is either 0 or over 40%.
const TILE = 112;
const GAP = 8;
const tileBasis = (count: number) => `clamp(0px, calc((${count * TILE + (count - 1) * GAP}px - 100%) * 999), 40%)`;

/** A row of tiles that shares the width equally; two in a row when the card is narrow. */
export function ChartCardTiles({ tiles, layout, className = '', ...props }: ChartCardTilesProps) {
  return (
    <div {...props} role="group" className={`flex flex-wrap gap-8 ${className}`}>
      {tiles.map((t, i) => (
        <ChartCardTile
          key={i}
          layout={layout}
          {...t}
          color={t.color ?? `var(--color-chart-series-${(i % 6) + 1})`}
          style={{ flex: `1 1 ${tileBasis(tiles.length)}`, ...t.style }}
        />
      ))}
    </div>
  );
}

export interface ChartCardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma "Title". */
  title: ReactNode;
  /** Figma "Value": the headline. It is a polite live region, so a value that follows hover or focus is announced. */
  headline: ReactNode;
  /** Figma "Unit": text after the headline. */
  unit?: ReactNode;
  /** Figma "Trend": text of the Trend Chip, e.g. "6.8%". */
  delta?: ReactNode;
  /** Direction of the trend chip. Default `up`. */
  deltaTrend?: Trend;
  /** Figma "Range": the selected option id. Shown when `ranges` is set (or alone, as the only option). */
  range?: string;
  defaultRange?: string;
  /** Options of the period select, ids or `{ id, label }`. */
  ranges?: ChartCardRange[];
  onRangeChange?: (id: string) => void;
  /** Accessible name of the select. Default "Period". */
  rangeLabel?: string;
  /** id of the title element, so the card can name itself. */
  titleId?: string;
}

export function ChartCardHeader({
  title,
  headline,
  unit,
  delta,
  deltaTrend = 'up',
  range,
  defaultRange,
  ranges,
  onRangeChange,
  rangeLabel: rangeLabelProp,
  titleId,
  className = '',
  ...props
}: ChartCardHeaderProps) {
  const t = useMessages();
  const rangeLabel = rangeLabelProp ?? t('common.period');
  const options = (ranges ?? (range ? [range] : [])).map((r) => (typeof r === 'string' ? { id: r, label: r } : r));
  return (
    // With less than 128 px left for the title, the period goes to its own line.
    <div {...props} className={`flex flex-wrap items-start gap-12 ${className}`}>
      <div className="flex min-w-0 flex-[1_1_128px] flex-col gap-2">
        <div id={titleId} className="truncate text-p2 text-secondary">
          {title}
        </div>
        <div aria-live="polite" className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
          <span className="min-w-0 break-words font-heading text-h3 text-primary tabular-nums">{headline}</span>
          {unit && <span className="text-p3 text-secondary">{unit}</span>}
          {delta && (
            <TrendChip trend={deltaTrend} size="sm">
              {delta}
            </TrendChip>
          )}
        </div>
      </div>
      {options.length > 0 && (
        <Select
          aria-label={rangeLabel}
          size="sm"
          className="min-w-152 max-w-full shrink-0"
          startContent={<CalendarBlank aria-hidden className="size-16 shrink-0" />}
          selectedKey={range}
          defaultSelectedKey={defaultRange ?? options[0].id}
          onSelectionChange={(k: Key | null) => k != null && onRangeChange?.(String(k))}
        >
          {options.map((o) => (
            <ListBoxItem key={o.id} id={o.id}>
              {o.label}
            </ListBoxItem>
          ))}
        </Select>
      )}
    </div>
  );
}

export interface ChartCardProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>,
    Omit<ChartCardHeaderProps, keyof HTMLAttributes<HTMLDivElement> | 'titleId'> {
  title: ReactNode;
  /** The chart body and anything under it (tiles, legend). */
  children?: ReactNode;
}

/** Surface of every chart card: a header (title, headline, unit, trend, period) and the chart as children. */
export function ChartCard({
  title,
  headline,
  unit,
  delta,
  deltaTrend,
  range,
  defaultRange,
  ranges,
  onRangeChange,
  rangeLabel,
  children,
  className = '',
  ...props
}: ChartCardProps) {
  const id = useId();
  return (
    <div
      role="group"
      aria-labelledby={id}
      {...props}
      data-surface="secondary"
      className={`flex w-480 max-w-full flex-col gap-12 rounded-(--shape-chart-card-container) bg-secondary p-16 forced-edge ${className}`}
    >
      <ChartCardHeader
        {...{ title, headline, unit, delta, deltaTrend, range, defaultRange, ranges, onRangeChange, rangeLabel }}
        titleId={id}
      />
      {children}
    </div>
  );
}
