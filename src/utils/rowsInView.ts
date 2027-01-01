/** Where each row starts, and at the end where the last one stops. */
export function rowTops(heights: number[]) {
  const tops = new Float64Array(heights.length + 1);
  for (let i = 0; i < heights.length; i++) tops[i + 1] = tops[i] + heights[i];
  return tops;
}

/** The last row that starts at or above `y`. */
function rowAt(tops: Float64Array, y: number) {
  let low = 0;
  let high = tops.length - 2;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (tops[middle] <= y) low = middle;
    else high = middle - 1;
  }
  return low;
}

export interface RowRange {
  start: number;
  /** One past the last row. */
  end: number;
}

/**
 * Rows to draw for the part of the list between `top` and `bottom`, with half a screen (300 px at least) to spare on both
 * sides. Returns `now` while it still has half of that to spare, so that most scroll events draw nothing.
 */
export function rowsInView(tops: Float64Array, top: number, bottom: number, now: RowRange): RowRange {
  const count = tops.length - 1;
  if (!count) return now;
  const spare = Math.max(300, (bottom - top) / 2);
  const range = (extra: number) => ({
    start: rowAt(tops, top - extra),
    end: rowAt(tops, Math.max(bottom, top) + extra) + 1,
  });
  const needed = range(spare / 2);
  if (now.start <= needed.start && Math.min(now.end, count) >= needed.end) {
    // Also not far too many, after a resize or when the rows have changed.
    const most = range(spare * 2);
    if (now.start >= most.start && now.end <= most.end) return now;
  }
  const next = range(spare);
  return next.start === now.start && next.end === now.end ? now : next;
}
