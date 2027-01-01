import { useState, type Key, type ReactNode } from 'react';
import type { Selection } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { Column, type ColumnProps } from './KanbanColumn';

export type KanbanSize = 'sm' | 'md' | 'lg';
export type KanbanVariant = 'plain' | 'tinted';
export type KanbanColor = 'neutral' | 'blue' | 'orange' | 'red' | 'green' | 'purple';

export interface KanbanCardData {
  id: string;
  title: string;
  /** Figma "Slot": a short label with a colored dot. */
  label?: string;
  labelColor?: KanbanColor;
  /** Figma "Progress". */
  progress?: { value: number; max: number };
  /** Figma "Footer": names of the assignees, shown as an avatar group. */
  assignees?: string[];
  date?: string;
  isDisabled?: boolean;
}

export interface KanbanColumnData<C extends KanbanCardData = KanbanCardData> {
  id: string;
  title: string;
  color?: KanbanColor;
  cards: C[];
}

export interface KanbanProps<C extends KanbanCardData = KanbanCardData> {
  /** Figma "Size": sets the column width (240, 280, 320) and the card density. */
  size?: KanbanSize;
  /** Figma "Variant": tinted columns with a pill header. */
  variant?: KanbanVariant;
  /** Controlled columns. Use `onColumnsChange` to receive the result of every move. */
  columns?: KanbanColumnData<C>[];
  defaultColumns?: KanbanColumnData<C>[];
  onColumnsChange?: (columns: KanbanColumnData<C>[]) => void;
  /** Figma "Add button": shows "New task" under every column and an add action in its header. */
  onAddCard?: (columnId: string) => void;
  /**
   * Long columns scroll inside themselves: the header and the add button stay, and the cards fade at the edges.
   * Give the board a height with `className`, for example `h-480`. Columns shorter than the board keep their own height.
   */
  scrollColumns?: boolean;
  addLabel?: string;
  /**
   * Your own content under the built-in fields of a card: a status, the last line of a log, buttons.
   * Cards can hold extra fields for it: `columns` takes any type that extends `KanbanCardData`.
   */
  renderCardContent?: (card: C, column: KanbanColumnData<C>) => ReactNode;
  /** Adds a button to every column header that folds the column into a narrow strip with its title and card count. */
  collapsible?: boolean;
  /** The ids of the folded columns, controlled. Needs `collapsible`. */
  collapsedKeys?: Iterable<Key>;
  /** The ids of the columns that start folded. Needs `collapsible`. */
  defaultCollapsedKeys?: Iterable<Key>;
  onCollapsedChange?: (keys: Set<Key>) => void;
  /** Extra header actions, shown on hover and focus (Figma "More"). */
  renderColumnActions?: (column: KanbanColumnData<C>) => ReactNode;
  /** Figma "Kanban Empty". */
  renderEmptyState?: (column: KanbanColumnData<C>) => ReactNode;
  selectionMode?: 'none' | 'multiple';
  selectedKeys?: Selection;
  onSelectionChange?: (keys: Selection) => void;
  'aria-label'?: string;
  className?: string;
}

const boardGap: Record<KanbanSize, string> = { sm: 'gap-12 p-12', md: 'gap-16 p-16', lg: 'gap-20 p-20' };

/** Removes the cards from every column and inserts them in `toId`, before/after the target card (or at the end). */
function moveCards<C extends KanbanCardData>(
  cols: KanbanColumnData<C>[],
  ids: string[],
  toId: string,
  target?: { key: Key; dropPosition: string },
): KanbanColumnData<C>[] {
  if (target && ids.includes(String(target.key))) return cols;
  const moved = ids.flatMap((id) => cols.flatMap((c) => c.cards).filter((c) => c.id === id));
  return cols.map((c) => {
    const rest = c.cards.filter((x) => !ids.includes(x.id));
    if (c.id !== toId) return { ...c, cards: rest };
    const t = target ? rest.findIndex((x) => x.id === target.key) : -1;
    const at = t < 0 ? rest.length : t + (target?.dropPosition === 'after' ? 1 : 0);
    return { ...c, cards: [...rest.slice(0, at), ...moved, ...rest.slice(at)] };
  });
}

/** A board of columns. Cards move between and within columns by pointer or keyboard (Enter on its "Move" button picks up, arrows and Tab move, Enter drops). */
export function Kanban<C extends KanbanCardData = KanbanCardData>({
  size = 'md',
  variant = 'plain',
  columns,
  defaultColumns = [],
  onColumnsChange,
  collapsible = false,
  collapsedKeys,
  defaultCollapsedKeys,
  onCollapsedChange,
  className = '',
  'aria-label': labelProp,
  ...rest
}: KanbanProps<C>) {
  const t = useMessages();
  const label = labelProp ?? t('kanban.label');
  const [state, setState] = useState(defaultColumns);
  const [innerCollapsed, setInnerCollapsed] = useState<Set<Key>>(() => new Set(defaultCollapsedKeys));
  const cols = columns ?? state;
  const collapsed = new Set(collapsible ? (collapsedKeys ?? innerCollapsed) : []);
  const onMove: ColumnProps<C>['onMove'] = (ids, toId, target) => {
    const next = moveCards(cols, ids, toId, target);
    if (next === cols) return;
    setState(next);
    onColumnsChange?.(next);
  };
  const onToggle = (id: string) => {
    const next = new Set(collapsed);
    if (!next.delete(id)) next.add(id);
    setInnerCollapsed(next);
    onCollapsedChange?.(next);
  };
  return (
    <div role="group" aria-label={label} className={`flex items-start overflow-x-auto ${boardGap[size]} ${className}`}>
      {cols.map((column) => (
        <Column
          key={column.id}
          column={column}
          size={size}
          variant={variant}
          onMove={onMove}
          isCollapsed={collapsed.has(column.id)}
          onToggle={collapsible ? () => onToggle(column.id) : undefined}
          {...rest}
        />
      ))}
    </div>
  );
}
