import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  Button as AriaButton,
  GridList,
  GridListItem,
  Text,
  composeRenderProps,
  type GridListItemProps,
  type GridListProps,
  type Key,
  type PressEvent,
} from 'react-aria-components';
import { ArrowDown, ArrowLineDown, ArrowLineUp, ArrowUp, DotsSixVertical, DotsThree } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { Checkbox } from '../Checkbox/Checkbox';
import { IconButton, type IconButtonProps } from '../IconButton/IconButton';
import { DRAG_SLOP, isWithoutPointer, MoveMenu } from '../Menu/MoveMenu';
import { RadioIndicator } from '../Radio/Radio';
import { cx } from '../../utils/cx';
import { isLong, rowsBefore, RowWindow, useWindowedRow, WindowedRows } from '../../utils/windowedRows';
import { usePressAndHold } from '../../utils/usePressAndHold';
import { PinButton, PinnedSections, usePins, type PinOptions } from './ListViewPins';

export type ListViewVariant = 'default' | 'secondary';

export interface ListViewReorderEvent {
  /** The moved row. */
  keys: Set<Key>;
  /** The row it was dropped next to. */
  target: { key: Key; dropPosition: 'before' | 'after' };
}

export interface ListViewProps<T> extends Omit<GridListProps<T>, 'className' | 'selectionBehavior'>, PinOptions {
  /** Figma "Variant": `default` is a bordered card, `secondary` sits on a tinted surface. */
  variant?: ListViewVariant;
  /**
   * Turns on reordering: every row gets a grip at the end. Drag the grip, press it for a menu with
   * "Move up" and "Move down", or press Alt + Up / Down on a focused row.
   * Move the row in your data; the list animates the change.
   */
  onReorder?: (e: ListViewReorderEvent) => void;
  /**
   * From 101 rows on, only the rows in view are on the page, so a list of thousands of rows stays fast. The browser's own
   * search and print see only those. This puts all of them on the page.
   */
  renderAllRows?: boolean;
  className?: string;
}

interface DragState {
  key: Key;
  from: number;
  to: number;
  offset: number;
  rows: { key: Key; top: number; height: number }[];
}

interface RowsContextValue {
  register: (key: Key, el: HTMLElement | null) => void;
  /** Set when rows can be reordered. */
  startDrag?: (key: Key, e: ReactPointerEvent) => void;
  /** The grip was pressed, not dragged. */
  openMenu: (key: Key, e: PressEvent) => void;
  /** Set when rows can be pinned. */
  togglePin?: (key: Key, pointerType: string) => void;
  pinned: ReadonlySet<Key>;
}

/** Set only when rows move: reordering or pinning is on. */
const RowsContext = createContext<RowsContextValue | null>(null);
/** Apart from the rest, and read by the elements of the rows only: a drag changes it on every move of the pointer. */
const DragContext = createContext<DragState | null>(null);

// Springs as CSS curves: neighbours make way with a small overshoot, the dropped row settles with a larger one.
const MAKE_WAY = 'transform 320ms cubic-bezier(0.34, 1.3, 0.64, 1)';
const SETTLE = { duration: 420, easing: 'cubic-bezier(0.34, 1.45, 0.64, 1)' };
const LIFT = 1.03;
// While a finger holds a row it rises slowly, ready to fly to the pinned rows. Released early, it drops back at once.
const HOLD_STYLE =
  'touch-manipulation select-none [-webkit-touch-callout:none] transition-[background-color,scale,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-colors data-holding:z-1 data-holding:scale-103 data-holding:bg-overlay data-holding:shadow-3 data-holding:duration-500 motion-reduce:data-holding:scale-100';

/**
 * Figma List View. `selectionMode` gives "Selection" (none shows no control, single a radio, multiple a checkbox),
 * `selectedKeys` "Selected" and `disabledKeys` "State = disabled". Put `ListView.Item` inside, each with an `id`.
 */
export function ListView<T extends object>({
  variant = 'default',
  className = '',
  onReorder,
  pinnedKeys,
  defaultPinnedKeys,
  onPinnedChange,
  pinnedLabel,
  renderAllRows,
  ...props
}: ListViewProps<T>) {
  const t = useMessages();
  const pins = usePins({ pinnedKeys, defaultPinnedKeys, onPinnedChange });
  const { pinned } = pins;
  const els = useRef(new Map<Key, HTMLElement>());
  const [rowWindow] = useState(() => new RowWindow());
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  // Where every row was on screen just before a move; the next layout animates each row from there.
  const flip = useRef<{ tops: Map<Key, number>; lifted?: Key; focus?: { preventScroll: boolean } } | null>(null);
  const [message, setMessage] = useState('');
  const hasDragged = useRef(false);
  const grip = useRef<Element | null>(null);
  const [menu, setMenu] = useState<{
    key: Key;
    from: number;
    total: number;
    label: string;
    focusFirst: boolean;
  } | null>(null);
  const [isMenuOpen, setMenuOpen] = useState(false);

  const order = () =>
    [...els.current.entries()]
      .map(([key, el]) => ({ key, el, rect: el.getBoundingClientRect() }))
      .sort((a, b) => a.rect.top - b.rect.top);
  // A row is reordered among its own: pinned rows among the pinned ones.
  const orderWith = (key: Key) => order().filter((row) => pinned.has(row.key) === pinned.has(key));
  /** Keys in the same order. A long list has more rows than there are on the page. */
  const keysWith = (key: Key) => rowWindow.siblings(key) ?? orderWith(key).map((row) => row.key);

  const snapshot = (lifted?: Key) => {
    flip.current = { tops: new Map(order().map(({ key, rect }) => [key, rect.top])), lifted };
  };

  const commit = useCallback(
    (key: Key, target: Key, keys: Key[]) => {
      if (target === key || !onReorder) return;
      const to = keys.indexOf(target);
      onReorder({
        keys: new Set([key]),
        target: { key: target, dropPosition: to > keys.indexOf(key) ? 'after' : 'before' },
      });
      setMessage(t('listView.moved', { index: to + 1, total: keys.length }));
    },
    [onReorder, t],
  );
  // biome-ignore lint/correctness/useExhaustiveDependencies: `orderWith` and `snapshot` read refs, the DOM and `pinned`, which is listed.
  const start = useCallback(
    (key: Key, e: ReactPointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const rows = orderWith(key).map(({ key: k, rect }) => ({ key: k, top: rect.top, height: rect.height }));
      const from = rows.findIndex((r) => r.key === key);
      if (from < 0) return;
      const startY = e.clientY;
      hasDragged.current = false;
      const update = (next: DragState | null) => {
        dragRef.current = next;
        rowWindow.held = next?.key ?? null;
        setDrag(next);
      };
      update({ key, from, to: from, offset: 0, rows });

      const move = (ev: PointerEvent) => {
        const d = dragRef.current;
        if (!d) return;
        const offset = ev.clientY - startY;
        if (Math.abs(offset) >= DRAG_SLOP) hasDragged.current = true;
        const centre = rows[from].top + rows[from].height / 2 + offset;
        let to = from;
        for (let i = from + 1; i < rows.length; i++) if (centre > rows[i].top + rows[i].height / 2) to = i;
        for (let i = from - 1; i >= 0; i--) if (centre < rows[i].top + rows[i].height / 2) to = i;
        update({ ...d, offset, to });
      };
      const end = (ev: PointerEvent) => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        const d = dragRef.current;
        if (!d) return;
        snapshot(d.key);
        update(null);
        // Cancelled: the system took the gesture over, for example for a call. The row goes back.
        if (ev.type === 'pointercancel') return;
        // Not read from the page: the rows still stand where the drag has moved them.
        commit(d.key, d.rows[d.to].key, rowWindow.siblings(d.key) ?? d.rows.map((r) => r.key));
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    },
    [commit, pinned],
  );

  const play = () => {
    const f = flip.current;
    if (!f) return;
    flip.current = null;
    // A row that changes its section is a new element: give the focus back before measuring, as it may scroll.
    if (f.focus && f.lifted !== undefined)
      els.current.get(f.lifted)?.querySelector<HTMLElement>('[data-pin]')?.focus(f.focus);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const [key, el] of els.current) {
      const before = f.tops.get(key);
      if (before === undefined) continue;
      // In a long list a row can go far away: it still comes from no further than the edge of the screen.
      const delta = Math.min(Math.max(before - el.getBoundingClientRect().top, -innerHeight), innerHeight);
      const lifted = key === f.lifted;
      if (reduce || (!delta && !lifted)) continue;
      const from = `translateY(${delta}px)`;
      if (lifted) {
        // Opaque on its way: it passes over other rows.
        const surface = { backgroundColor: 'var(--background-color-overlay)', zIndex: 1 };
        el.animate(
          [
            { transform: `${from} scale(${LIFT})`, boxShadow: 'var(--shadow-3)', ...surface },
            { ...surface, offset: 0.8 },
            { transform: 'none', zIndex: 1 },
          ],
          SETTLE,
        );
      } else el.animate([{ transform: from }, { transform: 'none' }], { ...SETTLE, duration: 320 });
    }
  };
  // React Aria puts changed rows on the page in a render of its own, right after this one and before the browser paints.
  useLayoutEffect(() => {
    if (flip.current) queueMicrotask(play);
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: `snapshot` only reads refs and the DOM, so it never goes stale.
  const togglePin = useCallback(
    (key: Key, pointerType: string) => {
      snapshot(key);
      // Only the keyboard follows the row out of view; a finger or a mouse stays where it is.
      if (flip.current && pointerType !== 'hold') flip.current.focus = { preventScroll: pointerType !== 'keyboard' };
      setMessage(t(pinned.has(key) ? 'listView.unpinned' : 'listView.pinned'));
      pins.toggle(key);
    },
    [pins.toggle, pinned, t],
  );

  const onKeyDownCapture = (e: KeyboardEvent) => {
    if (!onReorder || !e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-reorder-key]');
    const row = order().find((r) => r.el === el);
    if (!row) return;
    const rows = keysWith(row.key);
    const from = rows.indexOf(row.key);
    e.preventDefault();
    e.stopPropagation();
    const to = Math.min(Math.max(from + (e.key === 'ArrowUp' ? -1 : 1), 0), rows.length - 1);
    if (to === from) return;
    snapshot();
    commit(row.key, rows[to], rows);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: `keysWith` reads refs, the DOM and `pinned`, which is listed.
  const openMenu = useCallback(
    (key: Key, e: PressEvent) => {
      // Letting go of a dragged row is a press too. It can come up to 80 ms after the finger lifts, when the next drag
      // has already begun.
      if ((hasDragged.current || dragRef.current) && !isWithoutPointer(e)) return;
      const rows = keysWith(key);
      grip.current = e.target;
      setMessage(''); // The next move may end at the same place, and an unchanged text is not read again.
      setMenu({
        key,
        from: rows.indexOf(key),
        total: rows.length,
        label: e.target.getAttribute('aria-label') ?? '',
        focusFirst: isWithoutPointer(e),
      });
      setMenuOpen(true);
    },
    [pinned],
  );
  const moveFromMenu = (action: Key) => {
    if (!menu) return;
    const rows = keysWith(menu.key);
    const from = rows.indexOf(menu.key);
    const last = rows.length - 1;
    const to = { up: from - 1, down: from + 1, top: 0, bottom: last }[action as 'up' | 'down' | 'top' | 'bottom'];
    if (from < 0 || to < 0 || to > last || to === from) return;
    snapshot(menu.key);
    commit(menu.key, rows[to], rows);
  };

  const movesRows = !!onReorder || pins.isOn;
  const ctx = useMemo<RowsContextValue>(
    () => ({
      register: (key, el) => {
        if (el) els.current.set(key, el);
        else els.current.delete(key);
      },
      startDrag: onReorder ? start : undefined,
      openMenu,
      togglePin: pins.isOn ? togglePin : undefined,
      pinned,
    }),
    [onReorder, start, openMenu, pins.isOn, togglePin, pinned],
  );

  return (
    <RowsContext.Provider value={movesRows ? ctx : null}>
      <div className="contents" onKeyDownCapture={onKeyDownCapture}>
        <WindowedRows rows={rowWindow} isOff={renderAllRows}>
          <DragContext.Provider value={drag}>
            <GridList
              render={(list, { state }) => (
                <div
                  {...(list as ComponentProps<'div'>)}
                  aria-rowcount={!renderAllRows && isLong(state.collection) ? rowsBefore(state.collection) : undefined}
                />
              )}
              {...props}
              items={pins.isOn ? undefined : props.items}
              selectionBehavior="toggle"
              className={`isolate flex flex-col p-4 outline-none ${
                variant === 'default'
                  ? 'rounded-(--shape-list-view-container) border border-secondary bg-primary'
                  : 'rounded-(--shape-list-view-container) bg-secondary'
              } ${className}`}
            >
              {pins.isOn ? (
                <PinnedSections
                  items={props.items}
                  dependencies={props.dependencies}
                  pinned={pinned}
                  label={pinnedLabel}
                >
                  {props.children}
                </PinnedSections>
              ) : (
                props.children
              )}
            </GridList>
          </DragContext.Provider>
        </WindowedRows>
      </div>
      {movesRows && (
        // An open menu hides the page from screen readers, all but what has this attribute.
        <span role="status" data-live-announcer className="sr-only">
          {message}
        </span>
      )}
      {onReorder && menu && (
        <MoveMenu
          label={menu.label}
          triggerRef={grip}
          focusFirst={menu.focusFirst}
          isOpen={isMenuOpen}
          onOpenChange={setMenuOpen}
          onAction={moveFromMenu}
          items={[
            { id: 'up', label: t('common.moveUp'), icon: <ArrowUp />, isDisabled: menu.from === 0 },
            { id: 'down', label: t('common.moveDown'), icon: <ArrowDown />, isDisabled: menu.from === menu.total - 1 },
            { id: 'top', label: t('common.moveToTop'), icon: <ArrowLineUp />, isDisabled: menu.from === 0 },
            {
              id: 'bottom',
              label: t('common.moveToBottom'),
              icon: <ArrowLineDown />,
              isDisabled: menu.from === menu.total - 1,
            },
          ]}
        />
      )}
    </RowsContext.Provider>
  );
}

export type ListViewItemProps = Omit<GridListItemProps, 'children' | 'className'> & {
  /** `ListView.Icon`, `ListView.Title`, `ListView.Description` and `ListView.Action`. */
  children: ReactNode;
  className?: string;
};

type RowElementProps = ComponentProps<'div'> & {
  rowKey?: Key;
  /** The caller's own element. */
  draw?: (props: ComponentProps<'div'>) => ReactElement;
};

/** The element of a row: where it stands while a row is dragged, and which one it is in a long list. */
const RowElement = forwardRef<HTMLDivElement, RowElementProps>(function RowElement(
  { rowKey, draw, className, style, ...props },
  ref,
) {
  const drag = useContext(DragContext);
  const windowed = useWindowedRow(ref);
  const i = drag ? drag.rows.findIndex((r) => r.key === rowKey) : -1;
  const lifted = !!drag && rowKey === drag.key;
  let move: CSSProperties | undefined;
  if (lifted) {
    move = { transform: `translateY(${drag.offset}px) scale(${LIFT})`, zIndex: 1, position: 'relative' };
  } else if (drag && i >= 0) {
    const h = drag.rows[drag.from].height;
    const shift = i > drag.from && i <= drag.to ? -h : i < drag.from && i >= drag.to ? h : 0;
    move = { transform: shift ? `translateY(${shift}px)` : undefined, transition: MAKE_WAY };
  }
  const row = {
    ...props,
    ...windowed,
    'data-lifted': lifted || undefined,
    style: { ...style, ...move },
    // Selected rows share one fill, but not while a dragged row moves them apart.
    className: cx(className, !drag && 'selected-fill-join'),
  };
  return draw ? draw(row) : <div {...row} />;
});

function Item({ className = '', children, ...props }: ListViewItemProps) {
  const t = useMessages();
  const rows = useContext(RowsContext);
  const key = props.id ?? (typeof children === 'string' ? children : undefined);
  const canReorder = !!rows?.startDrag;
  const canPin = !!rows?.togglePin && key !== undefined;
  const isPinned = canPin && rows.pinned.has(key);
  const textValue = props.textValue ?? (typeof children === 'string' ? children : undefined);
  const hold = usePressAndHold(
    canPin && !props.isDisabled ? () => rows.togglePin?.(key, 'hold') : undefined,
    'button, a, input, label',
  );
  return (
    <GridListItem
      {...props}
      {...hold.handlers}
      ref={rows && key !== undefined ? (el: HTMLDivElement | null) => rows.register(key, el) : undefined}
      data-reorder-key={canReorder ? String(key) : undefined}
      data-holding={hold.isHolding || undefined}
      render={(row, values) => (
        <RowElement
          {...(row as ComponentProps<'div'>)}
          rowKey={key}
          draw={props.render && ((own) => props.render!(own as typeof row, values))}
        />
      )}
      textValue={textValue}
      className={composeRenderProps(className, (cn, { isDisabled, isSelected }) =>
        cx(
          'group relative grid cursor-default items-center rounded-(--shape-list-view-item-container) px-12 py-8 outline-none',
          canReorder || canPin ? 'grid-cols-[auto_auto_1fr_auto_auto] pe-4' : 'grid-cols-[auto_auto_1fr_auto]',
          canPin && HOLD_STYLE,
          'data-lifted:bg-overlay data-lifted:shadow-[0_8px_18px_rgb(0_0_0/0.16)] data-lifted:after:hidden',
          'after:pointer-events-none after:absolute after:inset-x-12 after:bottom-0 after:h-px after:bg-(--border-color-secondary) last:after:hidden data-selected:after:hidden has-[+[data-selected]]:after:hidden',
          !canPin && 'transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          'data-focus-visible:focus-ring-inset selected-fill',
          isDisabled ? '' : 'data-hovered:bg-state-hover data-pressed:bg-state-pressed',
          isSelected && !isDisabled ? 'forced-highlight' : '',
          cn,
        ),
      )}
    >
      {({ selectionMode, isSelected, isHovered, isDisabled }) => (
        <>
          {selectionMode === 'multiple' && (
            <span className="col-start-1 row-span-2 row-start-1 me-12 flex">
              <Checkbox slot="selection" size="sm" />
            </span>
          )}
          {selectionMode === 'single' && (
            <span aria-hidden className="group/radio col-start-1 row-span-2 row-start-1 me-12 flex">
              <RadioIndicator size="sm" isSelected={isSelected} isHovered={isHovered} isDisabled={isDisabled} />
            </span>
          )}
          {children}
          {(canReorder || canPin) && key !== undefined && (
            <span className="col-start-5 row-span-2 row-start-1 -my-4 ms-12 flex items-center">
              {canPin && (
                <PinButton
                  isPinned={isPinned}
                  rowName={textValue}
                  isDisabled={isDisabled}
                  onPress={(e) => rows?.togglePin?.(key, e.pointerType)}
                />
              )}
              {canReorder && (
                <AriaButton
                  aria-label={t('listView.move', { row: textValue ?? '' }).trim()}
                  aria-haspopup="menu"
                  onPress={(e) => rows?.openMenu(key, e)}
                  onPointerDown={(e) => rows?.startDrag?.(key, e)}
                  className={cx(
                    'flex size-36 cursor-grab touch-none items-center justify-center rounded-full outline-none data-focus-visible:focus-ring transition-colors duration-(--duration-fast) ease-standard [&_svg]:size-20',
                    'text-icon-secondary not-group-data-lifted:hover:text-icon-primary group-data-lifted:cursor-grabbing group-data-lifted:text-accent',
                  )}
                >
                  <DotsSixVertical aria-hidden />
                </AriaButton>
              )}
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
    <span aria-hidden className="col-start-2 row-span-2 row-start-1 me-12 flex text-icon-secondary [&_svg]:size-20">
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
