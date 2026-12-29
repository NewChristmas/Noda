import { useState, type FocusEvent, type PointerEvent, type MouseEvent, type ReactNode } from 'react';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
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
  /** Figma "State": the id of the highlighted source or target. `null` = default. */
  active?: string | null;
  defaultActive?: string | null;
  /** The id of the source or target that is now highlighted. For a single flow it is the id of its source. */
  onActiveChange?: (id: string | null) => void;
  /** Figma "Axis labels". */
  axisLabels?: boolean;
  sourceAxisLabel?: ReactNode;
  targetAxisLabel?: ReactNode;
  /** Writes a sum of flows in the header, e.g. `(v) => `${v}h``. By default a number in the language of the app. */
  formatValue?: (value: number) => string;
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

/** What is highlighted: everything of one source or one target, or a single flow. */
type Item = { side: 'source' | 'target'; id: string } | { side: 'flow'; link: SankeyLink };
interface Band {
  link: SankeyLink;
  /** Top edge and thickness on the left and on the right. */
  y0: number;
  y1: number;
  h0: number;
  h1: number;
}

const isSame = (a: Item | null, b: Item | null) =>
  a === b ||
  (a?.side === 'flow' && b?.side === 'flow'
    ? a.link.source === b.link.source && a.link.target === b.link.target
    : a?.side !== 'flow' && b?.side !== 'flow' && a?.side === b?.side && a?.id === b?.id);
/** The id that `active` and `onActiveChange` use. */
const idOf = (item: Item | null) => (!item ? null : item.side === 'flow' ? item.link.source : item.id);

// Thin flows can be caught from a little outside.
const REACH = 4;

/**
 * The flow at a point of the plot; `x` is a share of its width. Flows overlap, so the one whose middle is closest wins,
 * and the current one is held while the pointer follows it across the others.
 */
function flowAt(bands: Band[], x: number, y: number, current: Item | null): SankeyLink | null {
  // Every edge is the same Bézier curve with its control points in the middle: find its parameter at this x.
  let lo = 0,
    hi = 1;
  for (let i = 0; i < 20; i++) {
    const t = (lo + hi) / 2;
    if (1.5 * t * (1 - t) + t ** 3 < x) lo = t;
    else hi = t;
  }
  const k = 3 * lo ** 2 - 2 * lo ** 3;
  let best: SankeyLink | null = null;
  let nearest = Infinity;
  for (const { link, y0, y1, h0, h1 } of bands) {
    const half = (h0 + (h1 - h0) * k) / 2;
    const away = Math.abs(y - (y0 + (y1 - y0) * k + half));
    // A point outside every flow takes the closest one, but any flow that it is inside comes first.
    const outside = Math.max(0, away - half);
    if (outside > REACH) continue;
    const distance = (isSame(current, { side: 'flow', link }) ? away / 2 : away) + (outside ? H : 0);
    if (distance < nearest) [best, nearest] = [link, distance];
  }
  return best;
}

/** Flow chart of a total split into parts. Point at a source, a target or a flow to follow it; press to keep it highlighted. */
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
  formatValue: formatValueProp,
  formatLink: formatLinkProp,
  title,
  headline,
  unit,
  delta,
  className = '',
  ...props
}: SankeyChartCardProps) {
  const t = useMessages();
  const locale = useAppLocale();
  const formatValue = formatValueProp ?? ((v: number) => new Intl.NumberFormat(locale ?? 'en').format(v));
  const sourceAxisLabel = sourceAxisLabelProp === undefined ? t('sankeyChart.source') : sourceAxisLabelProp;
  const targetAxisLabel = targetAxisLabelProp === undefined ? t('sankeyChart.target') : targetAxisLabelProp;
  const formatLink =
    formatLinkProp ??
    ((l: SankeyLink, from: SankeyNode, to: SankeyNode) =>
      t('sankeyChart.link', { source: text(from.label), target: text(to.label), value: formatValue(l.value) }));
  const find = (id: string | null | undefined): Item | null =>
    sources.some((n) => n.id === id)
      ? { side: 'source', id: id! }
      : targets.some((n) => n.id === id)
        ? { side: 'target', id: id! }
        : null;
  // `pinned` stays after a press, `pointed` follows the pointer or the focus and comes first.
  const [{ pointed, pinned }, setState] = useState(() => ({
    pointed: null as Item | null,
    pinned: find(defaultActive),
  }));
  const inner = pointed ?? pinned;
  const current = active === undefined || (active !== null && idOf(inner) === active) ? inner : find(active);
  const set = (next: Item | null, pin = pinned) => {
    if (isSame(next, pointed) && isSame(pin, pinned)) return;
    setState({ pointed: next, pinned: pin });
    const id = idOf(next ?? pin);
    if (id !== idOf(inner)) onActiveChange?.(id);
  };
  const press = (item: Item | null) => set(item, isSame(item, pinned) ? null : item);
  const nodeProps = (item: Item) => ({
    type: 'button' as const,
    'aria-pressed': isSame(pinned, item),
    onPointerEnter: () => set(item),
    // A click focuses too: only the keyboard highlights by focus, or the highlight would outlive the pointer.
    onFocus: (e: FocusEvent) => e.currentTarget.matches(':focus-visible') && set(item),
    onBlur: () => set(null),
    onClick: () => press(item),
  });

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
  const bands: Band[] = S.flatMap((s) =>
    links
      .filter((l) => l.source === s.n.id)
      .map((link) => {
        const h0 = link.value * s.k,
          h1 = link.value * T[0].k;
        const y0 = sOff.get(link.source)!,
          y1 = tOff.get(link.target)!;
        sOff.set(link.source, y0 + h0);
        tOff.set(link.target, y1 + h1);
        return { link, y0, y1, h0, h1 };
      }),
  );
  const mid = (X0 + X1) / 2;
  const path = ({ y0, y1, h0, h1 }: Band) =>
    `M${X0} ${y0}C${mid} ${y0} ${mid} ${y1} ${X1} ${y1}V${y1 + h1}C${mid} ${y1 + h1} ${mid} ${y0 + h0} ${X0} ${y0 + h0}Z`;
  const underPointer = (e: PointerEvent | MouseEvent): Item | null => {
    const box = e.currentTarget.getBoundingClientRect();
    const link = flowAt(bands, (e.clientX - box.left) / box.width, ((e.clientY - box.top) / box.height) * H, current);
    return link && { side: 'flow', link };
  };

  const isLit = (l: SankeyLink) =>
    !current || (current.side === 'flow' ? isSame(current, { side: 'flow', link: l }) : l[current.side] === current.id);
  const isDim = (side: 'source' | 'target', id: string) =>
    !!current && !(current.side === side && current.id === id) && !links.some((l) => l[side] === id && isLit(l));
  const fade = 'transition-opacity duration-(--duration-fast) motion-reduce:transition-none';

  // The header follows what is highlighted.
  const source = (id: string) => sources.find((n) => n.id === id)!;
  const target = (id: string) => targets.find((n) => n.id === id)!;
  let shown = { title, headline };
  if (current?.side === 'source')
    shown = {
      title: source(current.id).label,
      headline: source(current.id).detail ?? formatValue(sum('source', current.id)),
    };
  if (current?.side === 'target')
    shown = { title: target(current.id).label, headline: formatValue(sum('target', current.id)) };
  if (current?.side === 'flow')
    shown = {
      title: (
        <>
          {source(current.link.source).label} → {target(current.link.target).label}
        </>
      ),
      headline: formatValue(current.link.value),
    };

  // The label columns keep their share of the width and never get narrower than their text;
  // the flows between them take the rest, down to 64 px. After that the labels on the right are cut.
  const pct = (v: number) => `${(v / W) * 100}%`;
  return (
    <ChartCard
      {...props}
      {...shown}
      // The unit and the trend belong to the total.
      unit={current ? undefined : unit}
      delta={current ? undefined : delta}
      className={`w-672 ${className}`}
    >
      <div
        className="flex"
        style={{ height: H }}
        onPointerLeave={() => set(null)}
        onKeyDown={(e) => e.key === 'Escape' && set(null, null)}
      >
        <div
          className="flex shrink-0 flex-col"
          style={{ minWidth: pct(X0), maxWidth: `max(${pct(X0)}, 104px)`, gap: SOURCE_GAP }}
        >
          {S.map(({ n, h }) => (
            <button
              key={n.id}
              {...nodeProps({ side: 'source', id: n.id })}
              // The zone reaches the middle of the gap, so the highlight doesn't blink between two sources.
              className="focus-visible:focus-ring relative flex shrink-0 before:absolute before:inset-x-0 before:-inset-y-6 items-center rounded-4 text-p3 outline-none"
              style={{ height: h }}
            >
              <span className={`min-w-0 flex-1 pr-8 text-right ${fade} ${isDim('source', n.id) ? 'opacity-40' : ''}`}>
                <span className="block text-primary">{n.label}</span>
                <span className="block text-secondary">{n.detail}</span>
              </span>
              <span
                aria-hidden
                className={`h-full w-8 shrink-0 forced-color-adjust-none rounded-(--shape-sankey-chart-card-node) ${fade} ${isDim('source', n.id) ? 'opacity-30' : ''}`}
                style={{ background: color(n.id) }}
              />
            </button>
          ))}
        </div>
        <svg
          aria-hidden
          viewBox={`${X0} 0 ${X1 - X0} ${H}`}
          preserveAspectRatio="none"
          className={`h-full min-w-64 flex-1 basis-0 ${pointed?.side === 'flow' ? 'cursor-pointer' : ''}`}
          onPointerMove={(e) => set(underPointer(e))}
          onClick={(e) => press(underPointer(e))}
        >
          {bands.map((band) => (
            <path
              key={`${band.link.source}-${band.link.target}`}
              d={path(band)}
              fill={color(band.link.source)}
              style={{ opacity: !current ? 0.3 : isLit(band.link) ? 0.5 : 0.06 }}
              className={`${fade} ease-standard`}
            />
          ))}
        </svg>
        <div className="flex min-w-0 flex-col" style={{ minWidth: pct(W - X1), gap: TARGET_GAP }}>
          {T.map(({ n, h }) => (
            <button
              key={n.id}
              {...nodeProps({ side: 'target', id: n.id })}
              className="focus-visible:focus-ring relative flex shrink-0 items-center rounded-4 text-p3 outline-none before:absolute before:inset-x-0 before:-inset-y-4"
              style={{ height: h }}
            >
              <span
                aria-hidden
                className={`h-full w-8 shrink-0 rounded-(--shape-sankey-chart-card-node) bg-icon-tertiary ${fade} ${isDim('target', n.id) ? 'opacity-30' : ''}`}
              />
              <span
                className={`flex min-w-0 gap-4 whitespace-nowrap pl-8 ${fade} ${isDim('target', n.id) ? 'opacity-40' : ''}`}
              >
                <span className="truncate text-primary">{n.label}</span>
                <span className="text-secondary">{n.detail}</span>
              </span>
            </button>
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
