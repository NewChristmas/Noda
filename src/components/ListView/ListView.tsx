import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import {
  GridList,
  GridListItem,
  Text,
  composeRenderProps,
  type GridListItemProps,
  type GridListProps,
  type Key,
} from 'react-aria-components';
import { DotsSixVertical, DotsThree } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { Checkbox } from '../Checkbox/Checkbox';
import { IconButton, type IconButtonProps } from '../IconButton/IconButton';
import { RadioIndicator } from '../Radio/Radio';
import { cx } from '../../utils/cx';

export type ListViewVariant = 'default' | 'secondary';

export interface ListViewReorderEvent {
  /** The moved row. */
  keys: Set<Key>;
  /** The row it was dropped next to. */
  target: { key: Key; dropPosition: 'before' | 'after' };
}

export interface ListViewProps<T> extends Omit<GridListProps<T>, 'className' | 'selectionBehavior'> {
  /** Figma "Variant": `default` is a bordered card, `secondary` sits on a tinted surface. */
  variant?: ListViewVariant;
  /**
   * Turns on reordering: every row gets a grip at the end. Drag the grip, or press Alt + Up / Down on a focused row.
   * Move the row in your data; the list animates the change.
   */
  onReorder?: (e: ListViewReorderEvent) => void;
  className?: string;
}

interface DragState {
  key: Key;
  from: number;
  to: number;
  offset: number;
  rows: { key: Key; top: number; height: number }[];
}

interface ReorderContextValue {
  register: (key: Key, el: HTMLElement | null) => void;
  start: (key: Key, e: ReactPointerEvent) => void;
  drag: DragState | null;
}

const ReorderContext = createContext<ReorderContextValue | null>(null);

// Springs as CSS curves: neighbours make way with a small overshoot, the dropped row settles with a larger one.
const MAKE_WAY = 'transform 320ms cubic-bezier(0.34, 1.3, 0.64, 1)';
const SETTLE = { duration: 420, easing: 'cubic-bezier(0.34, 1.45, 0.64, 1)' };
const LIFT = 1.03;

/**
 * Figma List View. `selectionMode` gives "Selection" (none shows no control, single a radio, multiple a checkbox),
 * `selectedKeys` "Selected" and `disabledKeys` "State = disabled". Put `ListView.Item` inside.
 */
export function ListView<T extends object>({
  variant = 'default',
  className = '',
  onReorder,
  ...props
}: ListViewProps<T>) {
  const t = useMessages();
  const els = useRef(new Map<Key, HTMLElement>());
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  // Where every row was on screen just before a move; the next layout animates each row from there.
  const flip = useRef<{ tops: Map<Key, number>; lifted?: Key } | null>(null);
  const [message, setMessage] = useState('');

  const order = () =>
    [...els.current.entries()]
      .map(([key, el]) => ({ key, el, rect: el.getBoundingClientRect() }))
      .sort((a, b) => a.rect.top - b.rect.top);

  const snapshot = (lifted?: Key) => {
    flip.current = { tops: new Map(order().map(({ key, rect }) => [key, rect.top])), lifted };
  };

  const commit = useCallback(
    (key: Key, from: number, to: number, rows: { key: Key }[]) => {
      if (to === from || !onReorder) return;
      onReorder({ keys: new Set([key]), target: { key: rows[to].key, dropPosition: to > from ? 'after' : 'before' } });
      setMessage(t('listView.moved', { index: to + 1, total: rows.length }));
    },
    [onReorder, t],
  );
  // biome-ignore lint/correctness/useExhaustiveDependencies: `order` and `snapshot` only read refs and the DOM, so they never go stale.
  const start = useCallback(
    (key: Key, e: ReactPointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const rows = order().map(({ key: k, rect }) => ({ key: k, top: rect.top, height: rect.height }));
      const from = rows.findIndex((r) => r.key === key);
      if (from < 0) return;
      const startY = e.clientY;
      const update = (next: DragState | null) => {
        dragRef.current = next;
        setDrag(next);
      };
      update({ key, from, to: from, offset: 0, rows });

      const move = (ev: PointerEvent) => {
        const d = dragRef.current;
        if (!d) return;
        const offset = ev.clientY - startY;
        const centre = rows[from].top + rows[from].height / 2 + offset;
        let to = from;
        for (let i = from + 1; i < rows.length; i++) if (centre > rows[i].top + rows[i].height / 2) to = i;
        for (let i = from - 1; i >= 0; i--) if (centre < rows[i].top + rows[i].height / 2) to = i;
        update({ ...d, offset, to });
      };
      const end = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        const d = dragRef.current;
        if (!d) return;
        snapshot(d.key);
        update(null);
        commit(d.key, d.from, d.to, d.rows);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    },
    [commit],
  );

  useLayoutEffect(() => {
    const f = flip.current;
    if (!f) return;
    flip.current = null;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const [key, el] of els.current) {
      const before = f.tops.get(key);
      if (before === undefined) continue;
      const delta = before - el.getBoundingClientRect().top;
      const lifted = key === f.lifted;
      if (reduce || (!delta && !lifted)) continue;
      el.animate(
        [
          { transform: `translateY(${delta}px) scale(${lifted ? LIFT : 1})`, zIndex: lifted ? 1 : 0 },
          { transform: 'none', zIndex: lifted ? 1 : 0 },
        ],
        { ...SETTLE, duration: lifted ? SETTLE.duration : 320 },
      );
    }
  });

  const onKeyDownCapture = (e: KeyboardEvent) => {
    if (!onReorder || !e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-reorder-key]');
    const rows = order();
    const from = rows.findIndex((r) => r.el === el);
    if (from < 0) return;
    e.preventDefault();
    e.stopPropagation();
    const to = Math.min(Math.max(from + (e.key === 'ArrowUp' ? -1 : 1), 0), rows.length - 1);
    if (to === from) return;
    snapshot();
    commit(rows[from].key, from, to, rows);
  };

  const ctx = useMemo<ReorderContextValue>(
    () => ({
      register: (key, el) => {
        if (el) els.current.set(key, el);
        else els.current.delete(key);
      },
      start,
      drag,
    }),
    [start, drag],
  );

  return (
    <ReorderContext.Provider value={onReorder ? ctx : null}>
      <div className="contents" onKeyDownCapture={onKeyDownCapture}>
        <GridList
          {...props}
          selectionBehavior="toggle"
          className={`flex flex-col p-4 outline-none ${
            variant === 'default'
              ? 'rounded-(--shape-list-view-container) border border-secondary bg-primary'
              : 'rounded-(--shape-list-view-container) bg-secondary'
          } ${className}`}
        />
      </div>
      {onReorder && (
        <span role="status" className="sr-only">
          {message}
        </span>
      )}
    </ReorderContext.Provider>
  );
}

export type ListViewItemProps = Omit<GridListItemProps, 'children' | 'className'> & {
  /** `ListView.Icon`, `ListView.Title`, `ListView.Description` and `ListView.Action`. */
  children: ReactNode;
  className?: string;
};

function Item({ className = '', children, ...props }: ListViewItemProps) {
  const reorder = useContext(ReorderContext);
  const key = props.id ?? (typeof children === 'string' ? children : undefined);
  const drag = reorder?.drag;
  let style: CSSProperties | undefined;
  let lifted = false;
  if (drag && key !== undefined) {
    const i = drag.rows.findIndex((r) => r.key === key);
    const h = drag.rows[drag.from].height;
    if (key === drag.key) {
      lifted = true;
      style = { transform: `translateY(${drag.offset}px) scale(${LIFT})`, zIndex: 1, position: 'relative' };
    } else {
      const shift = i > drag.from && i <= drag.to ? -h : i < drag.from && i >= drag.to ? h : 0;
      style = { transform: shift ? `translateY(${shift}px)` : undefined, transition: MAKE_WAY };
    }
  }
  return (
    <GridListItem
      {...props}
      ref={reorder && key !== undefined ? (el: HTMLDivElement | null) => reorder.register(key, el) : undefined}
      data-reorder-key={reorder ? String(key) : undefined}
      data-lifted={lifted || undefined}
      style={style}
      textValue={props.textValue ?? (typeof children === 'string' ? children : undefined)}
      className={composeRenderProps(className, (cn, { isDisabled, isSelected }) =>
        cx(
          'group relative grid cursor-default items-center gap-x-12 rounded-(--shape-list-view-item-container) px-12 py-8 outline-none',
          reorder ? 'grid-cols-[auto_auto_1fr_auto_auto] pe-4' : 'grid-cols-[auto_auto_1fr_auto]',
          'data-lifted:bg-overlay data-lifted:shadow-[0_8px_18px_rgb(0_0_0/0.16)] data-lifted:after:hidden',
          'after:pointer-events-none after:absolute after:inset-x-12 after:bottom-0 after:h-px after:bg-(--border-color-secondary) last:after:hidden data-selected:after:hidden has-[+[data-selected]]:after:hidden',
          'transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          'data-focus-visible:shadow-[inset_0_0_0_2px_var(--border-color-focus)]',
          isDisabled ? '' : 'data-hovered:bg-state-hover data-pressed:bg-state-pressed',
          isSelected && !isDisabled ? 'bg-state-selected' : '',
          cn,
        ),
      )}
    >
      {({ selectionMode, isSelected, isHovered, isDisabled }) => (
        <>
          {selectionMode === 'multiple' && (
            <span className="col-start-1 row-span-2 row-start-1 flex">
              <Checkbox slot="selection" size="sm" />
            </span>
          )}
          {selectionMode === 'single' && (
            <span aria-hidden className="group/radio col-start-1 row-span-2 row-start-1 flex">
              <RadioIndicator size="sm" isSelected={isSelected} isHovered={isHovered} isDisabled={isDisabled} />
            </span>
          )}
          {children}
          {reorder && key !== undefined && (
            <span
              aria-hidden
              onPointerDown={(e) => {
                e.stopPropagation();
                reorder.start(key, e);
              }}
              className={cx(
                'col-start-5 row-span-2 row-start-1 -my-4 flex size-36 cursor-grab touch-none items-center justify-center rounded-full transition-colors duration-(--duration-fast) ease-standard [&_svg]:size-20',
                lifted ? 'cursor-grabbing text-accent' : 'text-icon-secondary hover:text-icon-primary',
              )}
            >
              <DotsSixVertical />
            </span>
          )}
        </>
      )}
    </GridListItem>
  );
}

/** Figma "Icon": the leading glyph. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <span aria-hidden className="col-start-2 row-span-2 row-start-1 flex text-icon-secondary [&_svg]:size-20">
      {children}
    </span>
  );
}

/** Figma "Title". */
function Title({ children }: { children: ReactNode }) {
  return (
    <span className="col-start-3 row-start-1 truncate text-p2 font-medium text-primary group-data-disabled:text-disabled">
      {children}
    </span>
  );
}

/** Figma "Description". */
function Description({ children }: { children: ReactNode }) {
  return (
    <Text
      slot="description"
      className="col-start-3 row-start-2 truncate text-p3 text-secondary group-data-disabled:text-disabled"
    >
      {children}
    </Text>
  );
}

/** Figma "Action": one row action, an icon button (ghost, sm) that usually opens a menu. */
function Action({
  icon = <DotsThree />,
  ...props
}: Partial<Pick<IconButtonProps, 'icon'>> & Omit<IconButtonProps, 'icon' | 'variant' | 'size'>) {
  return (
    <span className="col-start-4 row-span-2 row-start-1 ms-12 flex">
      <IconButton {...props} icon={icon} variant="ghost" size="sm" />
    </span>
  );
}

ListView.Item = Item;
ListView.Icon = Icon;
ListView.Title = Title;
ListView.Description = Description;
ListView.Action = Action;
