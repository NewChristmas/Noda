interface OrderColumn {
  id: string;
  pinned?: 'start';
  allowsReordering?: boolean;
}

/**
 * The columns in the order of the ids. Ids without a column are skipped. A column that is missing from the ids, for
 * example one added after the order was saved, stays after the column that stands before it in `columns`.
 */
export function orderColumns<C extends { id: string }>(columns: C[], order?: readonly string[]): C[] {
  if (!order) return columns;
  const listed = [...new Set(order)].flatMap((id) => columns.find((c) => c.id === id) ?? []);
  columns.forEach((column, i) => {
    if (listed.includes(column)) return;
    listed.splice(i === 0 ? 0 : listed.indexOf(columns[i - 1]) + 1, 0, column);
  });
  return listed;
}

/**
 * First and last place a column can take. It moves among the movable columns next to it, pinned ones among the pinned:
 * a column without `allowsReordering` keeps its place, so nothing goes past it.
 */
export function moveRange(columns: OrderColumn[], id: string): { first: number; last: number } | undefined {
  const at = columns.findIndex((c) => c.id === id);
  const column = columns[at];
  if (!column?.allowsReordering) return undefined;
  const joins = (c?: OrderColumn) => c?.allowsReordering && c.pinned === column.pinned;
  let [first, last] = [at, at];
  while (joins(columns[first - 1])) first--;
  while (joins(columns[last + 1])) last++;
  return first === last ? undefined : { first, last };
}

/** Ids of the columns after the column has moved to the place `to`. */
export function moveColumn(columns: { id: string }[], id: string, to: number): string[] {
  const rest = columns.map((c) => c.id).filter((c) => c !== id);
  rest.splice(to, 0, id);
  return rest;
}
