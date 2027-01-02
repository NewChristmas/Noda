import type { Lane, LanesItem, LanesStatus } from './Lanes';

/** An item with everything that was left out filled in. */
export interface PlacedItem {
  item: LanesItem;
  lane: Lane;
  start: number;
  end: number;
  /** Goes on until now. */
  isOpen: boolean;
  status: LanesStatus;
  row: number;
}

/** Puts items that go on at the same time into rows, each in the first row that is free. Takes them sorted by their start. */
export function intoRows(items: { start: number; end: number }[]): { rows: number[]; count: number } {
  const ends: number[] = [];
  const rows = items.map(({ start, end }) => {
    const free = ends.findIndex((last) => last <= start);
    const row = free < 0 ? ends.length : free;
    ends[row] = end;
    return row;
  });
  return { rows, count: Math.max(1, ends.length) };
}

/** The items of a lane in the order of time, each with its row. */
export function placeItems(lane: Lane, now?: number): { lane: Lane; items: PlacedItem[]; count: number } {
  const items = lane.items
    .map((item) => {
      const start = Number(item.start);
      // Work that is planned without an end has not started: it is a moment in the future.
      const isOpen = item.end === undefined && (now === undefined || start <= now);
      const end = Math.max(start, Number(item.end ?? now ?? start));
      const status = item.status ?? (item.end !== undefined ? 'complete' : isOpen ? 'running' : 'planned');
      return { item, lane, start, end, isOpen, status };
    })
    .sort((a, b) => a.start - b.start || b.end - a.end);
  const { rows, count } = intoRows(items);
  return { lane, count, items: items.map((item, i) => ({ ...item, row: rows[i] })) };
}

const moveKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'] as const;
type MoveKey = (typeof moveKeys)[number];
export const isMoveKey = (key: string): key is MoveKey => moveKeys.includes(key as MoveKey);

/** Where a key goes from an item: along its lane, or to the item of the next lane that is the closest in time. */
export function neighbour(lanes: PlacedItem[][], id: string | undefined, key: MoveKey): PlacedItem | undefined {
  const row = lanes.findIndex((items) => items.some(({ item }) => item.id === id));
  if (row < 0) return undefined;
  const items = lanes[row];
  const i = items.findIndex(({ item }) => item.id === id);
  if (key === 'Home') return items[0];
  if (key === 'End') return items.at(-1);
  if (key === 'ArrowLeft') return items[i - 1];
  if (key === 'ArrowRight') return items[i + 1];

  const withItems = (lane: PlacedItem[]) => lane.length > 0;
  const next = key === 'ArrowUp' ? lanes.slice(0, row).reverse().find(withItems) : lanes.slice(row + 1).find(withItems);
  const distance = (p: PlacedItem) => Math.abs(p.start + p.end - items[i].start - items[i].end);
  return next?.reduce((a, b) => (distance(b) < distance(a) ? b : a));
}

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** How far before the next item the line turns to it. */
const TURN = 10;
const RADIUS = 6;

/**
 * The line from one item to the next: down (or up) to the middle of its row, then to its start. It begins where the next item
 * starts, or at the end of the first one. When both start together it goes around the start of the first.
 */
export function handoffPath(from: Box, to: Box): string {
  const [y1, y2] = [(from.top + from.bottom) / 2, (to.top + to.bottom) / 2];
  const x2 = to.left;
  if (Math.abs(y2 - y1) < 1) return x2 > from.right ? `M${from.right} ${y1}H${x2}` : '';
  const x1 = Math.min(from.right, x2) - TURN;
  const dy = Math.sign(y2 - y1);
  const r = Math.min(RADIUS, Math.abs(y2 - y1) / 2);
  const edge = dy > 0 ? from.bottom : from.top;
  const start = x1 > from.left ? `M${x1} ${edge}` : `M${from.left} ${y1}H${x1 + r}Q${x1} ${y1} ${x1} ${y1 + dy * r}`;
  return `${start}V${y2 - dy * r}Q${x1} ${y2} ${x1 + r} ${y2}H${x2}`;
}
