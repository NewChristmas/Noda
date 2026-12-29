/**
 * SVG path of a smooth line through points sorted by x. The curve never goes above or below its points (a monotone cubic,
 * as in Line Chart and Area Chart), so a small chart doesn't show a rise or a fall that is not in the data.
 */
export function smoothPath(points: readonly (readonly [x: number, y: number])[]): string {
  const last = points.length - 1;
  const f = (v: number) => v.toFixed(1);
  // Slope of every segment, then of the curve at every point.
  const slope = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0] || 1));
  const tangent = points.map((_, i) => {
    if (i === 0 || i === last) return slope[i ? i - 1 : 0] ?? 0;
    const [a, b] = [slope[i - 1], slope[i]];
    // A peak or a dip is level.
    if (a * b <= 0) return 0;
    return Math.sign(a) * Math.min(Math.abs(a + b) / 2, 3 * Math.abs(a), 3 * Math.abs(b));
  });
  return points
    .map(([x, y], i) => {
      if (!i) return `M${f(x)} ${f(y)}`;
      const [px, py] = points[i - 1];
      const third = (x - px) / 3;
      return `C${f(px + third)} ${f(py + tangent[i - 1] * third)} ${f(x - third)} ${f(y - tangent[i] * third)} ${f(x)} ${f(y)}`;
    })
    .join('');
}
