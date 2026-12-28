import { useMemo, type ReactNode } from 'react';
import { ReferenceLine, ZIndexLayer, usePlotArea, useYAxisScale } from 'recharts';
import { useMessages } from '../LocaleProvider/useMessages';
import { axisTick, chartMargin, labelWidth, seriesColor, type CartesianSeries } from './Chart';

/*
 * Marks on top of the lines of Line Chart and Area Chart: the lowest and the highest point, and a reference line.
 */

export interface ChartReferenceLine {
  /** Value on the y-axis. The axis grows when the value is above the data. */
  value: number;
  /** What the value is: "Budget", "Average". Shown on the line together with the value. */
  label: string;
}

export interface ChartMarksProps {
  /** Figma "Min and max": mark the lowest and the highest point with their values. `true` takes the first series, a series `key` takes that one. */
  minMax?: boolean | string;
  /** Figma "Reference line": a dashed line across the plot, such as a budget or an average. */
  referenceLine?: ChartReferenceLine;
}

type Row = Record<string, unknown>;
interface Point {
  index: number;
  value: number;
}
export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
interface Label extends Box {
  text: string;
  /** `end` keeps the right edge exact when the label is pushed away from it. */
  anchor: 'start' | 'middle' | 'end';
}

/** Lowest and highest point of a series; the first of equal ones. Gaps in the data are skipped. */
export function findMinMax(data: Row[], key: string): { min: Point; max: Point } | undefined {
  let min: Point | undefined;
  let max: Point | undefined;
  data.forEach((row, index) => {
    const value = row[key] == null ? Number.NaN : Number(row[key]);
    if (!Number.isFinite(value)) return;
    if (!min || value < min.value) min = { index, value };
    if (!max || value > max.value) max = { index, value };
  });
  return min && max && { min, max };
}

const LINE = 16;
/** From the centre of a point to its label. */
const GAP = 8;

const overlap = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/** Label above or below a point, moved sideways when it would leave `bounds`. */
export function placeLabel(text: string, x: number, y: number, side: 'above' | 'below', bounds: Box): Label {
  const width = labelWidth(text);
  const below = side === 'below' && y + GAP + LINE <= bounds.bottom;
  const top = below ? y + GAP : y - GAP - LINE;
  const box = { text, top, bottom: top + LINE };
  if (x + width / 2 > bounds.right) return { ...box, anchor: 'end', left: bounds.right - width, right: bounds.right };
  if (x - width / 2 < bounds.left) return { ...box, anchor: 'start', left: bounds.left, right: bounds.left + width };
  return { ...box, anchor: 'middle', left: x - width / 2, right: x + width / 2 };
}

/** Label of the reference line, in the corner where it covers the least of the lines and none of the other labels. */
export function placeReference(
  text: string,
  y: number,
  bounds: Box,
  lines: { x: number; y: number }[][],
  labels: Box[],
): Label {
  const width = labelWidth(text);
  const covered = (box: Box) =>
    lines.reduce((sum, points) => {
      for (let i = 1; i < points.length; i++) {
        const [a, b] = [points[i - 1], points[i]];
        // A look every 4 px: also where two points are far apart.
        const steps = Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) / 4) || 1;
        for (let step = 0; step <= steps; step++) {
          const x = a.x + ((b.x - a.x) * step) / steps;
          const at = a.y + ((b.y - a.y) * step) / steps;
          if (x > box.left && x < box.right && at > box.top && at < box.bottom) sum++;
        }
      }
      return sum;
    }, 0);
  const corners = (['above', 'below'] as const).flatMap((side) =>
    (['end', 'start'] as const).map((anchor): Label => {
      const top = side === 'above' ? y - LINE - 2 : y + 2;
      const left = anchor === 'end' ? bounds.right - width : bounds.left;
      return { text, anchor, left, right: left + width, top, bottom: top + LINE };
    }),
  );
  const cost = (box: Box) =>
    covered(box) +
    labels.filter((label) => overlap(box, label)).length * 1000 +
    (box.top < bounds.top || box.bottom > bounds.bottom ? 10000 : 0);
  return corners.reduce((best, next) => (cost(next) < cost(best) ? next : best));
}

/** Cuts a text that is wider than the plot. */
export function fitText(text: string, width: number) {
  if (labelWidth(text) <= width) return text;
  let cut = [...text];
  while (cut.length > 1 && labelWidth(`${cut.join('')}…`) > width) cut = cut.slice(0, -1);
  return `${cut.join('').trimEnd()}…`;
}

const halo = {
  stroke: 'var(--background-color-primary)',
  strokeWidth: 4,
  strokeLinejoin: 'round',
  paintOrder: 'stroke',
} as const;

function MarkText({ label, color }: { label: Label; color: string }) {
  const x = { start: label.left, middle: (label.left + label.right) / 2, end: label.right }[label.anchor];
  return (
    <text x={x} y={label.top + 12} textAnchor={label.anchor} fontSize={12} fontWeight={500} fill={color} {...halo}>
      {label.text}
    </text>
  );
}

interface MarksLayerProps {
  data: Row[];
  series: CartesianSeries[];
  marked?: { points: { min: Point; max: Point }; color: string };
  referenceLine?: ChartReferenceLine;
  text: (value: number) => string;
  isAnimationActive: boolean;
}

function MarksLayer({ data, series, marked, referenceLine, text, isAnimationActive }: MarksLayerProps) {
  const plot = usePlotArea();
  const scale = useYAxisScale();
  if (!plot || !scale) return null;

  // Line and Area put the first point on the axis and the last one on the right edge; a single point is in the middle.
  const x = (index: number) =>
    data.length > 1 ? plot.x + (plot.width * index) / (data.length - 1) : plot.x + plot.width / 2;
  const y = (value: number) => Number(scale(value));
  // The margins above and to the right of the plot are free for labels.
  const bounds: Box = {
    left: plot.x + 4,
    right: plot.x + plot.width + chartMargin.right,
    top: 0,
    bottom: plot.y + plot.height,
  };

  const dots: { x: number; y: number }[] = [];
  const labels: Label[] = [];
  if (marked) {
    const { min, max } = marked.points;
    for (const [point, side] of [
      [max, 'above'],
      [min, 'below'],
    ] as const) {
      // A flat line has one label: its lowest value is also the highest.
      if (side === 'below' && min.value === max.value) break;
      const at = { x: x(point.index), y: y(point.value) };
      const label = placeLabel(fitText(text(point.value), bounds.right - bounds.left), at.x, at.y, side, bounds);
      dots.push(at);
      if (!labels.some((other) => overlap(label, other))) labels.push(label);
    }
  }

  let reference: Label | undefined;
  // Recharts draws no line without data, so there is nothing to name.
  if (referenceLine && data.length) {
    const value = text(referenceLine.value);
    const lines = series.map(({ key }) =>
      data.flatMap((row, i) => (row[key] == null ? [] : [{ x: x(i), y: y(Number(row[key])) }])),
    );
    reference = placeReference(
      // A long name is cut, the value stays whole.
      `${fitText(referenceLine.label, bounds.right - bounds.left - labelWidth(` ${value}`))} ${value}`,
      y(referenceLine.value),
      bounds,
      lines,
      labels,
    );
  }

  return (
    // Over the lines, under the crosshair and the hover markers.
    <ZIndexLayer zIndex={1000}>
      {/* Hidden: the same values are in the description of the chart. */}
      <g
        aria-hidden
        pointerEvents="none"
        // The lines draw themselves in first.
        style={isAnimationActive ? { animation: 'noda-enter-fade 300ms 1200ms both' } : undefined}
      >
        {dots.map((dot, i) => (
          <circle
            key={i}
            cx={dot.x}
            cy={dot.y}
            r={4}
            fill={marked?.color}
            stroke="var(--background-color-primary)"
            strokeWidth={2}
          />
        ))}
        {reference && <MarkText label={reference} color={axisTick.fill} />}
        {labels.map((label, i) => (
          <MarkText key={i} label={label} color="var(--text-color-primary)" />
        ))}
      </g>
    </ZIndexLayer>
  );
}

/** Marks for a chart: what to draw inside it, the text for screen readers and the changes the plot needs. */
export function useChartMarks({
  data,
  series,
  xKey,
  minMax,
  referenceLine,
  valueFormatter,
  labelFormatter,
  isAnimationActive,
}: ChartMarksProps & {
  data: Row[];
  series: CartesianSeries[];
  xKey: string;
  valueFormatter?: (value: number) => ReactNode;
  labelFormatter?: (label: ReactNode) => ReactNode;
  isAnimationActive: boolean;
}) {
  const t = useMessages();
  const key = minMax === true ? series[0]?.key : minMax || undefined;
  const index = series.findIndex((s) => s.key === key);
  const points = useMemo(() => (key && index >= 0 ? findMinMax(data, key) : undefined), [data, key, index]);

  // Labels are drawn in SVG, so a formatter that returns elements can't be used there.
  const plain = (node: ReactNode, value: unknown) =>
    typeof node === 'string' || typeof node === 'number' ? String(node) : String(value);
  const text = (value: number) => plain(valueFormatter?.(value), value);
  const category = (point: Point) => {
    const value = data[point.index][xKey] as ReactNode;
    return plain(labelFormatter?.(value), value);
  };

  const description = [
    points &&
      t('chart.minMax', {
        name: series[index].name,
        min: text(points.min.value),
        minAt: category(points.min),
        max: text(points.max.value),
        maxAt: category(points.max),
      }),
    referenceLine && `${referenceLine.label}: ${text(referenceLine.value)}.`,
  ]
    .filter(Boolean)
    .join(' ');

  return {
    description: description || undefined,
    // Room for a label over the highest point.
    margin: points || referenceLine ? { ...chartMargin, top: 24 } : chartMargin,
    /** The reference value counts for the width of the axis too. */
    axisData: referenceLine && series[0] ? [...data, { [series[0].key]: referenceLine.value }] : data,
    marks: (points || referenceLine) && (
      <>
        {referenceLine && (
          <ReferenceLine
            y={referenceLine.value}
            ifOverflow="extendDomain"
            stroke={axisTick.fill}
            strokeDasharray="4 4"
          />
        )}
        <MarksLayer
          data={data}
          series={series}
          marked={points ? { points, color: series[index].color ?? seriesColor(index) } : undefined}
          referenceLine={referenceLine}
          text={text}
          isAnimationActive={isAnimationActive}
        />
      </>
    ),
  };
}
