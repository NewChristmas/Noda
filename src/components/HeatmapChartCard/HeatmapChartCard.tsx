import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { labelWidth } from '../Chart/Chart';
import { ChartCard, type ChartCardProps } from '../ChartCard/ChartCard';

export interface HeatmapRow {
  label: string;
  values: number[];
}
export interface HeatmapCell {
  row: number;
  column: number;
}

export interface HeatmapChartCardProps extends Omit<ChartCardProps, 'children'> {
  /** One row per line; `values` has one number per column. */
  rows: HeatmapRow[];
  columns: string[];
  /** Figma "State": the highlighted cell (hover or focus). `null` = default. */
  active?: HeatmapCell | null;
  defaultActive?: HeatmapCell | null;
  onActiveChange?: (cell: HeatmapCell | null) => void;
  /** Figma "Legend". */
  legend?: boolean;
  legendLabels?: [ReactNode, ReactNode];
  /** Name of a cell: header title while active and accessible name. Default `row · column`. */
  cellLabel?: (row: string, column: string, value: number) => string;
  formatValue?: (value: number) => string;
  /** Only every n-th column label is drawn. Default 1. */
  labelEvery?: number;
}

const steps = [0.12, 0.34, 0.56, 0.78, 1];
const tint = (a: number) => `color-mix(in srgb, var(--color-chart-series-1) ${a * 100}%, transparent)`;

/** Grid of values as colour intensity. Hover or arrow keys move the highlighted cell. */
export function HeatmapChartCard({
  rows,
  columns,
  active,
  defaultActive = null,
  onActiveChange,
  legend = true,
  legendLabels: legendLabelsProp,
  cellLabel = (r, c) => `${r} · ${c}`,
  formatValue: formatValueProp,
  labelEvery = 1,
  title,
  headline,
  className = '',
  ...props
}: HeatmapChartCardProps) {
  const t = useMessages();
  const locale = useAppLocale();
  const legendLabels = legendLabelsProp ?? [t('heatmapChart.less'), t('heatmapChart.more')];
  const formatValue = formatValueProp ?? ((v: number) => v.toLocaleString(locale ?? 'en-US'));
  const [inner, setInner] = useState<HeatmapCell | null>(defaultActive);
  const [tab, setTab] = useState<HeatmapCell>({ row: 0, column: 0 });
  const grid = useRef<HTMLDivElement>(null);
  const cur = active === undefined ? inner : active;
  const set = (c: HeatmapCell | null) => {
    setInner(c);
    onActiveChange?.(c);
  };
  // Below this width neighbouring labels would touch: every other one goes away. 100cqw is the width of the grid.
  const labelRoom = Math.max(0, ...columns.map((c, i) => (i % labelEvery === 0 ? labelWidth(c) : 0)));
  const fullWidth = 32 + (columns.length / labelEvery) * (labelRoom + 4);
  const max = Math.max(...rows.flatMap((r) => r.values));
  const at = cur ? { r: rows[cur.row], c: columns[cur.column], v: rows[cur.row].values[cur.column] } : null;

  const onKeyDown = (e: KeyboardEvent, row: number, column: number) => {
    const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    const next = {
      row: Math.min(rows.length - 1, Math.max(0, row + d[0])),
      column: Math.min(columns.length - 1, Math.max(0, column + d[1])),
    };
    setTab(next);
    grid.current?.querySelector<HTMLElement>(`[data-cell="${next.row}-${next.column}"]`)?.focus();
  };

  return (
    <ChartCard
      {...props}
      title={at ? cellLabel(at.r.label, at.c, at.v) : title}
      headline={at ? formatValue(at.v) : headline}
      className={`w-448 ${className}`}
    >
      <div className="@container">
        <div
          ref={grid}
          role="grid"
          aria-label={typeof title === 'string' ? title : undefined}
          onPointerLeave={() => set(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) set(null);
          }}
          className="grid gap-x-4 gap-y-4 text-p3 text-secondary"
          style={{ gridTemplateColumns: `32px repeat(${columns.length}, minmax(0, 1fr))` }}
        >
          {rows.map((r, ri) => (
            <div key={r.label} role="row" className="col-span-full grid grid-cols-subgrid">
              <span role="rowheader" className={`leading-[20px] ${cur?.row === ri ? 'text-primary' : ''}`}>
                {r.label}
              </span>
              {r.values.map((v, ci) => {
                const on = cur?.row === ri && cur.column === ci;
                return (
                  <div
                    key={ci}
                    role="gridcell"
                    data-cell={`${ri}-${ci}`}
                    tabIndex={tab.row === ri && tab.column === ci ? 0 : -1}
                    aria-label={`${cellLabel(r.label, columns[ci], v)}: ${formatValue(v)}`}
                    onPointerEnter={() => set({ row: ri, column: ci })}
                    onFocus={() => {
                      setTab({ row: ri, column: ci });
                      set({ row: ri, column: ci });
                    }}
                    onKeyDown={(e) => onKeyDown(e, ri, ci)}
                    className={`h-20 forced-color-adjust-none rounded-(--shape-heatmap-chart-card-cell) ${on ? 'outline-2 outline-(--text-color-primary)' : 'outline-none'}`}
                    style={{ background: tint(on ? 1 : v / max) }}
                  />
                );
              })}
            </div>
          ))}
          <div role="row" aria-hidden className="col-span-full grid grid-cols-subgrid">
            <span />
            {columns.map((c, ci) => (
              <span
                key={ci}
                className={`flex justify-center whitespace-nowrap ${cur?.column === ci ? 'text-primary' : ''}`}
              >
                {ci % labelEvery === 0 && (
                  <span
                    className="shrink-0 overflow-x-clip"
                    style={
                      (ci / labelEvery) % 2 ? { maxWidth: `max(0px, (100cqw - ${fullWidth}px) * 999)` } : undefined
                    }
                  >
                    {c}
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
      {legend && (
        <div aria-hidden className="flex items-center justify-end gap-4 text-p3 text-secondary">
          {legendLabels[0]}
          {steps.map((s) => (
            <span key={s} className="size-10 forced-color-adjust-none rounded-2" style={{ background: tint(s) }} />
          ))}
          {legendLabels[1]}
        </div>
      )}
    </ChartCard>
  );
}
