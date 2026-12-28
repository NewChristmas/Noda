import { useState, type ReactNode } from 'react';
import { useMessages } from '../LocaleProvider/useMessages';
import { ChartCard, type ChartCardProps } from '../ChartCard/ChartCard';

export interface SankeyNode {
  id: string;
  label: ReactNode;
  /** Source: value under the name (`32h`). Target: text after the name (`· 22%`). */
  detail?: ReactNode;
  /** Source only: a CSS color for its bar and flows. Default `chart/series-N` by position. */
  color?: string;
}
export interface SankeyLink {
  source: string;
  target: string;
  value: number;
}

export interface SankeyChartCardProps extends Omit<ChartCardProps, 'children'> {
  sources: SankeyNode[];
  targets: SankeyNode[];
  /** Flows from a source id to a target id. Bar heights follow the sum of their flows. */
  links: SankeyLink[];
  /** Figma "State": the id of the highlighted source (hover or focus). `null` = default. */
  active?: string | null;
  defaultActive?: string | null;
  onActiveChange?: (id: string | null) => void;
  /** Figma "Axis labels". */
  axisLabels?: boolean;
  sourceAxisLabel?: ReactNode;
  targetAxisLabel?: ReactNode;
  /** Text of each flow for screen readers. */
  formatLink?: (link: SankeyLink, source: SankeyNode, target: SankeyNode) => string;
}

const W = 640,
  H = 320,
  X0 = 92,
  X1 = 492,
  SOURCE_GAP = 12,
  TARGET_GAP = 8;
const text = (n: ReactNode) => (typeof n === 'string' || typeof n === 'number' ? String(n) : '');

/** Flow chart of a total split into parts. Hover or focus a source to follow its flows. */
export function SankeyChartCard({
  sources,
  targets,
  links,
  active,
  defaultActive = null,
  onActiveChange,
  axisLabels = true,
  sourceAxisLabel: sourceAxisLabelProp,
  targetAxisLabel: targetAxisLabelProp,
  formatLink: formatLinkProp,
  title,
  headline,
  className = '',
  ...props
}: SankeyChartCardProps) {
  const t = useMessages();
  const sourceAxisLabel = sourceAxisLabelProp === undefined ? t('sankeyChart.source') : sourceAxisLabelProp;
  const targetAxisLabel = targetAxisLabelProp === undefined ? t('sankeyChart.target') : targetAxisLabelProp;
  const formatLink =
    formatLinkProp ??
    ((l: SankeyLink, from: SankeyNode, to: SankeyNode) =>
      t('sankeyChart.link', { source: text(from.label), target: text(to.label), value: l.value }));
  const [inner, setInner] = useState<string | null>(defaultActive);
  const current = active === undefined ? inner : active;
  const set = (id: string | null) => {
    setInner(id);
    onActiveChange?.(id);
  };

  const sum = (key: 'source' | 'target', id: string) => links.reduce((a, l) => a + (l[key] === id ? l.value : 0), 0);
  const total = links.reduce((a, l) => a + l.value, 0);
  const stack = (nodes: SankeyNode[], key: 'source' | 'target', gap: number) => {
    const k = (H - gap * (nodes.length - 1)) / total;
    let y = 0;
    return nodes.map((n) => {
      const h = sum(key, n.id) * k;
      const r = { n, y, h, k };
      y += h + gap;
      return r;
    });
  };
  const S = stack(sources, 'source', SOURCE_GAP);
  const T = stack(targets, 'target', TARGET_GAP);
  const color = (id: string) => {
    const i = sources.findIndex((s) => s.id === id);
    return sources[i].color ?? `var(--color-chart-series-${(i % 6) + 1})`;
  };

  const sOff = new Map(S.map((s) => [s.n.id, s.y]));
  const tOff = new Map(T.map((t) => [t.n.id, t.y]));
  const paths = S.flatMap((s) =>
    links
      .filter((l) => l.source === s.n.id)
      .map((l) => {
        const h = l.value * s.k;
        const y0 = sOff.get(l.source)!,
          y1 = tOff.get(l.target)!;
        sOff.set(l.source, y0 + h);
        tOff.set(l.target, y1 + l.value * T[0].k);
        const m = (X0 + X1) / 2,
          h1 = l.value * T[0].k;
        return {
          l,
          d: `M${X0} ${y0}C${m} ${y0} ${m} ${y1} ${X1} ${y1}V${y1 + h1}C${m} ${y1 + h1} ${m} ${y0 + h} ${X0} ${y0 + h}Z`,
        };
      }),
  );

  const sel = sources.find((s) => s.id === current);
  // The label columns keep their share of the width and never get narrower than their text;
  // the flows between them take the rest, down to 64 px. After that the labels on the right are cut.
  const pct = (v: number) => `${(v / W) * 100}%`;
  return (
    <ChartCard
      {...props}
      title={sel ? sel.label : title}
      headline={sel ? sel.detail : headline}
      className={`w-672 ${className}`}
    >
      <div className="flex" style={{ height: H }}>
        <div
          className="flex shrink-0 flex-col"
          style={{ minWidth: pct(X0), maxWidth: `max(${pct(X0)}, 104px)`, gap: SOURCE_GAP }}
        >
          {S.map(({ n, h }) => (
            <button
              key={n.id}
              type="button"
              onPointerEnter={() => set(n.id)}
              onPointerLeave={() => set(null)}
              onFocus={() => set(n.id)}
              onBlur={() => set(null)}
              className="focus-visible:focus-ring flex shrink-0 items-center rounded-4 text-p3 outline-none"
              style={{ height: h }}
            >
              <span
                className={`min-w-0 flex-1 pr-8 text-right transition-opacity duration-(--duration-fast) motion-reduce:transition-none ${sel && sel.id !== n.id ? 'opacity-40' : ''}`}
              >
                <span className="block text-primary">{n.label}</span>
                <span className="block text-secondary">{n.detail}</span>
              </span>
              <span
                aria-hidden
                className={`h-full w-8 shrink-0 forced-color-adjust-none rounded-(--shape-sankey-chart-card-node) transition-opacity duration-(--duration-fast) motion-reduce:transition-none ${sel && sel.id !== n.id ? 'opacity-30' : ''}`}
                style={{ background: color(n.id) }}
              />
            </button>
          ))}
        </div>
        <svg
          aria-hidden
          viewBox={`${X0} 0 ${X1 - X0} ${H}`}
          preserveAspectRatio="none"
          className="h-full min-w-64 flex-1 basis-0"
        >
          {paths.map(({ l, d }) => (
            <path
              key={`${l.source}-${l.target}`}
              d={d}
              fill={color(l.source)}
              style={{ opacity: !sel ? 0.3 : sel.id === l.source ? 0.5 : 0.06 }}
              className="transition-opacity duration-(--duration-fast) ease-standard motion-reduce:transition-none"
            />
          ))}
        </svg>
        <div className="flex min-w-0 flex-col" style={{ minWidth: pct(W - X1), gap: TARGET_GAP }}>
          {T.map(({ n, h }) => (
            <div key={n.id} className="flex shrink-0 items-center text-p3" style={{ height: h }}>
              <span
                aria-hidden
                className="h-full w-8 shrink-0 rounded-(--shape-sankey-chart-card-node) bg-icon-tertiary"
              />
              <span className="flex min-w-0 gap-4 whitespace-nowrap pl-8">
                <span className="truncate text-primary">{n.label}</span>
                <span className="text-secondary">{n.detail}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
      {axisLabels && (
        <div aria-hidden className="flex justify-between gap-12 text-p3 text-secondary">
          <span>{sourceAxisLabel}</span>
          <span>{targetAxisLabel}</span>
        </div>
      )}
      <ul className="sr-only">
        {links.map((l) => (
          <li key={`${l.source}-${l.target}`}>
            {formatLink(l, sources.find((s) => s.id === l.source)!, targets.find((t) => t.id === l.target)!)}
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}
