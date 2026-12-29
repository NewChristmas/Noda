import { useId, useState, type Key, type ReactNode } from 'react';
import { DotsSixVertical, PlusCircle } from 'lucevias';
import {
  Button as AriaButton,
  DropIndicator,
  GridList,
  GridListItem,
  useDragAndDrop,
  type Selection,
} from 'react-aria-components';
import { cx } from '../../utils/cx';
import { useScrollFade } from '../../utils/useScrollFade';
import { useMessages } from '../LocaleProvider/useMessages';
import { Avatar, AvatarGroup } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Progress } from '../Progress/Progress';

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

export interface KanbanColumnData {
  id: string;
  title: string;
  color?: KanbanColor;
  cards: KanbanCardData[];
}

export interface KanbanProps {
  /** Figma "Size": sets the column width (240, 280, 320) and the card density. */
  size?: KanbanSize;
  /** Figma "Variant": tinted columns with a pill header. */
  variant?: KanbanVariant;
  /** Controlled columns. Use `onColumnsChange` to receive the result of every move. */
  columns?: KanbanColumnData[];
  defaultColumns?: KanbanColumnData[];
  onColumnsChange?: (columns: KanbanColumnData[]) => void;
  /** Figma "Add button": shows "New task" under every column and an add action in its header. */
  onAddCard?: (columnId: string) => void;
  /**
   * Long columns scroll inside themselves: the header and the add button stay, and the cards fade at the edges.
   * Give the board a height with `className`, for example `h-480`. Columns shorter than the board keep their own height.
   */
  scrollColumns?: boolean;
  addLabel?: string;
  /** Extra header actions, shown on hover and focus (Figma "More"). */
  renderColumnActions?: (column: KanbanColumnData) => ReactNode;
  /** Figma "Kanban Empty". */
  renderEmptyState?: (column: KanbanColumnData) => ReactNode;
  selectionMode?: 'none' | 'multiple';
  selectedKeys?: Selection;
  onSelectionChange?: (keys: Selection) => void;
  'aria-label'?: string;
  className?: string;
}

const widths: Record<KanbanSize, string> = { sm: 'w-240', md: 'w-280', lg: 'w-320' };
const boardGap: Record<KanbanSize, string> = { sm: 'gap-12 p-12', md: 'gap-16 p-16', lg: 'gap-20 p-20' };
const cards: Record<KanbanSize, { root: string; title: string }> = {
  sm: { root: 'gap-4 p-8 rounded-(--shape-kanban-card-container-sm)', title: 'text-p3' },
  md: { root: 'gap-8 p-12 rounded-(--shape-kanban-card-container-md)', title: 'text-p2' },
  lg: { root: 'gap-12 p-16 rounded-(--shape-kanban-card-container-lg)', title: 'text-p1' },
};
const colors: Record<KanbanColor, { dot: string; pill: string; count: string; tint: string }> = {
  neutral: { dot: 'bg-strong', pill: 'bg-fill-tertiary text-primary', count: 'text-secondary', tint: 'bg-secondary' },
  blue: {
    dot: 'bg-accent-blue-500',
    pill: 'bg-accent-blue-100 text-accent-blue-800',
    count: 'text-accent-blue-600',
    tint: 'bg-accent-blue-50',
  },
  orange: {
    dot: 'bg-accent-orange-500',
    pill: 'bg-accent-orange-100 text-accent-orange-800',
    count: 'text-accent-orange-600',
    tint: 'bg-accent-orange-50',
  },
  red: {
    dot: 'bg-accent-red-500',
    pill: 'bg-accent-red-100 text-accent-red-800',
    count: 'text-accent-red-600',
    tint: 'bg-accent-red-50',
  },
  green: {
    dot: 'bg-accent-green-500',
    pill: 'bg-accent-green-100 text-accent-green-800',
    count: 'text-accent-green-600',
    tint: 'bg-accent-green-50',
  },
  purple: {
    dot: 'bg-accent-purple-500',
    pill: 'bg-accent-purple-100 text-accent-purple-800',
    count: 'text-accent-purple-600',
    tint: 'bg-accent-purple-50',
  },
};

const DRAG_TYPE = 'kanban-card';

/** Removes the cards from every column and inserts them in `toId`, before/after the target card (or at the end). */
function moveCards(
  cols: KanbanColumnData[],
  ids: string[],
  toId: string,
  target?: { key: Key; dropPosition: string },
): KanbanColumnData[] {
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

function CardContent({ card, size }: { card: KanbanCardData; size: KanbanSize }) {
  const t = useMessages();
  const { progress } = card;
  return (
    <>
      <span className={`${cards[size].title} font-medium text-primary`}>{card.title}</span>
      {card.label && (
        <span className="flex items-center gap-4 text-c1 text-secondary">
          <span aria-hidden className={`size-6 rounded-full ${colors[card.labelColor ?? 'neutral'].dot}`} />
          {card.label}
        </span>
      )}
      {progress && (
        <div className="flex items-center gap-8 text-c1 text-secondary">
          <Progress
            size="sm"
            className="min-w-0 flex-1"
            aria-label={t('kanban.progress')}
            value={progress.value}
            maxValue={progress.max}
            valueLabel={t('common.itemOf', { index: progress.value, total: progress.max })}
          />
          <span aria-hidden>
            {progress.value}/{progress.max}
          </span>
        </div>
      )}
      {(card.assignees?.length || card.date) && (
        <div className="flex items-center justify-between gap-8">
          {card.assignees?.length ? (
            <AvatarGroup size={24} max={3} aria-label={t('kanban.assignees')} className="p-2">
              {card.assignees.map((n) => (
                <Avatar key={n} name={n} />
              ))}
            </AvatarGroup>
          ) : (
            <span />
          )}
          {card.date && <span className="text-c1 text-secondary">{card.date}</span>}
        </div>
      )}
    </>
  );
}

interface ColumnProps
  extends Required<Pick<KanbanProps, 'size' | 'variant'>>,
    Pick<
      KanbanProps,
      | 'onAddCard'
      | 'scrollColumns'
      | 'addLabel'
      | 'renderColumnActions'
      | 'renderEmptyState'
      | 'selectionMode'
      | 'selectedKeys'
      | 'onSelectionChange'
    > {
  column: KanbanColumnData;
  onMove: (ids: string[], toId: string, target?: { key: Key; dropPosition: string }) => void;
}

function Column({
  column,
  size,
  variant,
  onAddCard,
  scrollColumns,
  addLabel,
  renderColumnActions,
  renderEmptyState,
  selectionMode,
  selectedKeys,
  onSelectionChange,
  onMove,
}: ColumnProps) {
  const t = useMessages();
  const color = colors[column.color ?? 'neutral'];
  const tinted = variant === 'tinted';
  const titleId = useId();
  const fade = useScrollFade<HTMLDivElement>({ size: 32, isDisabled: !scrollColumns });
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((k) => ({ [DRAG_TYPE]: String(k) })),
    acceptedDragTypes: [DRAG_TYPE],
    getAllowedDropOperations: () => ['move'],
    getDropOperation: () => 'move',
    onReorder: (e) => onMove([...e.keys].map(String), column.id, e.target),
    onInsert: async (e) =>
      onMove(
        await Promise.all(e.items.filter((i) => i.kind === 'text').map((i) => i.getText(DRAG_TYPE))),
        column.id,
        e.target,
      ),
    onRootDrop: async (e) =>
      onMove(await Promise.all(e.items.filter((i) => i.kind === 'text').map((i) => i.getText(DRAG_TYPE))), column.id),
    renderDropIndicator: (target) => (
      <DropIndicator
        target={target}
        className="h-0 rounded-(--shape-kanban-drop-indicator-container) border-accent bg-accent-subtle data-drop-target:mb-8 data-drop-target:h-64 data-drop-target:border data-drop-target:border-dashed"
      />
    ),
  });
  return (
    <div
      role="group"
      aria-labelledby={titleId}
      data-surface={tinted ? ((column.color ?? 'neutral') === 'neutral' ? 'secondary' : 'primary') : undefined}
      className={`flex shrink-0 flex-col gap-8 rounded-(--shape-kanban-column-container) ${widths[size]} ${tinted ? `px-12 pt-8 pb-12 ${color.tint}` : ''} ${scrollColumns ? 'max-h-full min-h-0' : ''}`}
    >
      <div className="group/header flex h-32 shrink-0 items-center justify-between px-4">
        <h2
          id={titleId}
          className={`m-0 flex items-center gap-8 py-4 text-p2 font-medium ${tinted ? `rounded-(--shape-kanban-column-header-label) px-8 ${color.pill}` : 'text-primary'}`}
        >
          <span aria-hidden className={`size-8 rounded-full ${color.dot}`} />
          {column.title}
          <span className={`text-c1 font-normal ${tinted ? color.count : 'text-tertiary'}`}>{column.cards.length}</span>
        </h2>
        <div className="flex gap-2 opacity-0 transition-opacity duration-(--duration-fast) group-focus-within/header:opacity-100 group-hover/header:opacity-100 motion-reduce:transition-none">
          {onAddCard && (
            <IconButton
              variant="ghost"
              size="sm"
              aria-label={t('kanban.addTo', { column: column.title })}
              icon={<PlusCircle />}
              onPress={() => onAddCard(column.id)}
            />
          )}
          {renderColumnActions?.(column)}
        </div>
      </div>
      <div
        data-surface={tinted ? undefined : 'secondary'}
        className={`flex flex-col ${tinted ? '' : 'rounded-(--shape-kanban-column-container) bg-secondary p-12'} ${scrollColumns ? 'min-h-0' : ''}`}
      >
        <GridList
          aria-label={column.title}
          items={column.cards}
          dragAndDropHooks={dragAndDropHooks}
          selectionMode={selectionMode}
          selectedKeys={selectedKeys}
          onSelectionChange={onSelectionChange}
          disabledKeys={column.cards.filter((c) => c.isDisabled).map((c) => c.id)}
          renderEmptyState={() => (
            <div className="mb-8 flex items-center justify-center rounded-(--shape-kanban-empty-container) border border-dashed border-primary px-16 py-24 text-center text-p3 text-secondary">
              {renderEmptyState?.(column) ?? t('kanban.empty')}
            </div>
          )}
          ref={fade.ref}
          onScroll={fade.onScroll}
          style={fade.style}
          // Every card has 8 px under it. A scrolling list reaches the edges of the column, so the fade starts there
          // and shadows and focus rings are not cut at the sides.
          className={cx(
            'flex flex-col outline-none data-drop-target:bg-accent-subtle',
            scrollColumns
              ? cx(
                  '-mx-12 min-h-0 overflow-y-auto overscroll-y-contain scroll-py-32 px-12 [scrollbar-width:none]',
                  tinted ? '-mt-4 pt-4' : '-mt-12 pt-12',
                  !onAddCard && '-mb-12 pb-4',
                )
              : !onAddCard && 'mb-[-8px]',
          )}
        >
          {(card) => (
            <GridListItem
              id={card.id}
              textValue={card.title}
              className={`group/card relative mb-8 flex shrink-0 cursor-default flex-col bg-primary shadow-1 outline-none transition-shadow duration-(--duration-fast) not-data-focus-visible:data-hovered:shadow-2 data-selected:inset-ring data-selected:forced-mark data-selected:inset-ring-(--border-color-accent) data-selected:bg-accent-subtle data-focus-visible:focus-ring data-dragging:opacity-50 data-dragging:shadow-3 data-disabled:opacity-50 motion-reduce:transition-none ${cards[size].root}`}
            >
              {/* Keyboard / screen-reader drag source; hidden for pointer users, who drag the whole card. */}
              <AriaButton
                slot="drag"
                aria-label={t('kanban.move', { card: card.title })}
                className="absolute top-8 right-8 flex size-24 items-center justify-center rounded-8 bg-primary text-icon-secondary opacity-0 outline-none data-focus-visible:opacity-100 data-focus-visible:focus-ring [&_svg]:size-16"
              >
                <DotsSixVertical aria-hidden />
              </AriaButton>
              <CardContent card={card} size={size} />
            </GridListItem>
          )}
        </GridList>
        {onAddCard && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full shrink-0 justify-start"
            onPress={() => onAddCard(column.id)}
          >
            <PlusCircle />
            {addLabel ?? t('kanban.addCard')}
          </Button>
        )}
      </div>
    </div>
  );
}

/** A board of columns. Cards move between and within columns by pointer or keyboard (Enter picks up, arrows move, Enter drops). */
export function Kanban({
  size = 'md',
  variant = 'plain',
  columns,
  defaultColumns = [],
  onColumnsChange,
  className = '',
  'aria-label': labelProp,
  ...rest
}: KanbanProps) {
  const t = useMessages();
  const label = labelProp ?? t('kanban.label');
  const [state, setState] = useState(defaultColumns);
  const cols = columns ?? state;
  const onMove: ColumnProps['onMove'] = (ids, toId, target) => {
    const next = moveCards(cols, ids, toId, target);
    if (next === cols) return;
    setState(next);
    onColumnsChange?.(next);
  };
  return (
    <div role="group" aria-label={label} className={`flex items-start overflow-x-auto ${boardGap[size]} ${className}`}>
      {cols.map((column) => (
        <Column key={column.id} column={column} size={size} variant={variant} onMove={onMove} {...rest} />
      ))}
    </div>
  );
}
