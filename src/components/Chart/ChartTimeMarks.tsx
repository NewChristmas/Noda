import { ZIndexLayer, usePlotArea } from 'recharts';
import { axisTick, labelWidth } from './Chart';

/*
 * Marks on the x-axis of Line Chart and Area Chart: a moment when something happened, and a highlighted stretch of time.
 */

export type ChartMarkTone = 'neutral' | 'success' | 'warning' | 'danger';

export interface ChartEvent {
  /** When it happened: one of the x values in `data`. An event at any other value is left out. */
  at: string | number;
  /** What happened, in one to three words: "New version", "Price change". */
  label: string;
  /** Color of the mark. The label carries the meaning, so the color never stands alone. Default `neutral`. */
  tone?: ChartMarkTone;
}

export interface ChartRange {
  /** Where it starts: one of the x values in `data`. */
  from: string | number;
  /** Where it ends: one of the x values in `data`. Leave it out while it is still going on. */
  to?: string | number;
  /** What the stretch is: "Outage", "Sale". */
  label: string;
  /** Color of the stretch. Default `neutral`. */
  tone?: ChartMarkTone;
}

/** An event or a range with its place in the data. `to` is set for a range only. */
export interface TimeMark {
  label: string;
  tone: ChartMarkTone;
  from: number;
  to?: number;
  /** A range without an end. */
  open?: boolean;
}

/** Places of the events and ranges in the data, by time. Those outside the data are left out. */
export function findTimeMarks(values: unknown[], events: ChartEvent[] = [], ranges: ChartRange[] = []): TimeMark[] {
  const names = values.map(String);
  const marks: TimeMark[] = [];
  for (const { from, to, label, tone = 'neutral' } of ranges) {
    const start = names.indexOf(String(from));
    const end = to == null ? names.length - 1 : names.indexOf(String(to));
    if (start < 0 || end < 0) continue;
    marks.push({ label, tone, from: Math.min(start, end), to: Math.max(start, end), open: to == null });
  }
  for (const { at, label, tone = 'neutral' } of events) {
    const from = names.indexOf(String(at));
    if (from >= 0) marks.push({ label, tone, from });
  }
  return marks.sort((a, b) => a.from - b.from);
}

/** Left and right edge of a range. A range of one point reaches halfway to its neighbours. */
export function rangeEdges(mark: TimeMark, count: number, left: number, width: number): [number, number] {
  const step = count > 1 ? width / (count - 1) : width;
  const to = mark.to ?? mark.from;
  const half = mark.from === to ? 0.5 : 0;
  const x = (index: number) => Math.min(left + width, Math.max(left, left + step * index));
  return count > 1 ? [x(mark.from - half), x(to + half)] : [left, left + width];
}

/** Height of one row of labels over the plot. */
export const TIME_ROW = 18;
const MAX_ROWS = 3;
/** From the line of a mark to its label. */
const GAP = 4;

export interface TimeLabel {
  text: string;
  left: number;
  right: number;
  /** Counted up from the plot. */
  row: number;
  anchor: 'start' | 'end';
}

/** `labelWidth` for a medium weight: a little wider, and never less than the real width, or the edge would cut the label. */
const mediumWidth = (text: string) => Math.ceil(labelWidth(text) * 1.04 + (text.match(/[mw]/g)?.length ?? 0) * 4);

/** Cuts a text that is wider than `width`. */
export function fitText(text: string, width: number, measure = labelWidth) {
  if (measure(text) <= width) return text;
  let cut = [...text];
  while (cut.length > 1 && measure(`${cut.join('')}…`) > width) cut = cut.slice(0, -1);
  return `${cut.join('').trimEnd()}…`;
}

/**
 * Labels in rows over the plot, each next to the line of its mark like a flag. No label covers another one or the line
 * of another mark. A mark whose label has no room gets `undefined`: the tooltip and the description still name it.
 */
export function placeTimeLabels(
  items: { text: string; x: number }[],
  bounds: { left: number; right: number },
): (TimeLabel | undefined)[] {
  const place = (order: number[]) => {
    const placed: (TimeLabel | undefined)[] = items.map(() => undefined);
    // The line of a label runs down through the rows under it.
    const crosses = (x: number, row: number, label: TimeLabel) =>
      label.row < row && x > label.left - 2 && x < label.right + 2;
    for (const i of order) {
      const { x } = items[i];
      const room = { start: bounds.right - x - GAP, end: x - GAP - bounds.left };
      const text = fitText(items[i].text, Math.max(room.start, room.end), mediumWidth);
      const width = mediumWidth(text);
      for (let option = 0; option < MAX_ROWS * 2 && !placed[i]; option++) {
        const anchor = option % 2 ? 'end' : 'start';
        if (width > room[anchor]) continue;
        const row = Math.floor(option / 2);
        const left = anchor === 'start' ? x + GAP : x - GAP - width;
        const label = { text, left, right: left + width, row, anchor } as const;
        const taken = placed.some(
          (other, j) =>
            other &&
            ((other.row === row && left < other.right + GAP * 2 && other.left < label.right + GAP * 2) ||
              crosses(x, row, other) ||
              crosses(items[j].x, other.row, label)),
        );
        if (!taken) placed[i] = label;
      }
    }
    return placed;
  };
  // From the right, every label stands after its line. Near the right edge they stand before it, and the other way works.
  const order = items.map((_, i) => i).sort((a, b) => items[a].x - items[b].x);
  const options = [place([...order].reverse()), place(order)];
  const score = (labels: (TimeLabel | undefined)[]) => labels.filter(Boolean).length * 10 - countRows(labels);
  return score(options[1]) > score(options[0]) ? options[1] : options[0];
}

export const countRows = (labels: (TimeLabel | undefined)[]) => Math.max(0, ...labels.map((l) => (l ? l.row + 1 : 0)));

const colors: Record<ChartMarkTone, string> = {
  neutral: axisTick.fill,
  success: 'var(--text-color-status-success)',
  warning: 'var(--text-color-status-warning)',
  danger: 'var(--text-color-status-danger)',
};

/** Outline of a text on the plot, in the color of the surface: keeps it readable on a line. */
export const halo = {
  stroke: 'var(--surface, var(--background-color-primary))',
  strokeWidth: 4,
  strokeLinejoin: 'round',
  paintOrder: 'stroke',
} as const;

interface TimeMarksLayerProps {
  marks: TimeMark[];
  labels: (TimeLabel | undefined)[];
  /** Number of points in the data. */
  count: number;
  /** Bottom of the lowest row of labels. */
  labelsBottom: number;
  isAnimationActive: boolean;
}

export function TimeMarksLayer({ marks, labels, count, labelsBottom, isAnimationActive }: TimeMarksLayerProps) {
  const plot = usePlotArea();
  if (!plot) return null;
  const bottom = plot.y + plot.height;
  // Hidden: the same words are in the description of the chart. The lines of the chart draw themselves in first.
  const group = {
    'aria-hidden': true,
    pointerEvents: 'none',
    style: isAnimationActive ? { animation: 'noda-enter-fade 300ms 1200ms both' } : undefined,
  } as const;
  const edges = marks.map((mark) =>
    mark.to == null ? [markX(mark, count, plot.x, plot.width), undefined] : rangeEdges(mark, count, plot.x, plot.width),
  );
  return (
    <>
      {/* Under the lines of the chart, over its grid. */}
      <ZIndexLayer zIndex={50}>
        <g {...group}>
          {marks.map((mark, i) => {
            const [x = 0, end] = edges[i];
            const label = labels[i];
            const top = label ? labelsBottom - TIME_ROW * (label.row + 1) + 2 : plot.y;
            return (
              <g key={i} stroke={colors[mark.tone]}>
                {end != null && (
                  <rect
                    x={x}
                    y={plot.y}
                    width={end - x}
                    height={plot.height}
                    fill={colors[mark.tone]}
                    fillOpacity={0.12}
                    stroke="none"
                  />
                )}
                <line x1={x} x2={x} y1={top} y2={bottom} strokeOpacity={0.6} />
              </g>
            );
          })}
        </g>
      </ZIndexLayer>
      <ZIndexLayer zIndex={1000}>
        <g {...group}>
          {marks.map((mark, i) => {
            const label = labels[i];
            return (
              <g key={i} fill={colors[mark.tone]}>
                {mark.to == null && <circle cx={edges[i][0]} cy={bottom} r={4} {...halo} strokeWidth={2} />}
                {label && (
                  <text
                    x={label.anchor === 'start' ? label.left : label.right}
                    y={labelsBottom - TIME_ROW * label.row - 5}
                    textAnchor={label.anchor}
                    fontSize={12}
                    fontWeight={500}
                    {...halo}
                  >
                    {label.text}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </ZIndexLayer>
    </>
  );
}

/** Where the line of a mark stands: on its point, or on the start of its range. */
export function markX(mark: TimeMark, count: number, left: number, width: number) {
  if (mark.to != null) return rangeEdges(mark, count, left, width)[0];
  return count > 1 ? left + (width * mark.from) / (count - 1) : left + width / 2;
}
