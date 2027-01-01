import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type SyntheticEvent,
} from 'react';
import { flushSync } from 'react-dom';
import type { Key, Selection, SortDescriptor } from 'react-aria-components';
import { CaretRight } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { ActionBar } from '../ActionBar/ActionBar';
import { Button } from '../Button/Button';
import { EmptyState } from '../EmptyState/EmptyState';
import { IconButton } from '../IconButton/IconButton';
import { Input } from '../Input/Input';
import { ListView } from '../ListView/ListView';
import { NativeSelect } from '../NativeSelect/NativeSelect';
import { Pagination } from '../Pagination/Pagination';
import { Skeleton } from '../Skeleton/Skeleton';
import { Table, type TableAlign, type TableProps } from '../Table/Table';
import { cx } from '../../utils/cx';
import { RowWindow, WHOLE_UP_TO, WindowedRows } from '../../utils/windowedRows';
import { ColumnMenu } from './ColumnMenu';
import { moveColumn, moveRange, orderColumns } from './columnOrder';
import { useColumnDrag } from './useColumnDrag';

export interface DataGridRow {
  id: string /** Nested rows: they show under the row when it is expanded. */;
  children?: DataGridRow[];
}

export type DataGridSkeleton = 'text' | 'number' | 'badge' | 'avatar';

// Text lines vary by row so the loading table does not look like a barcode.
const lineWidths = ['70%', '55%', '80%', '60%', '75%'];
function CellSkeleton({ type = 'text', row, align }: { type?: DataGridSkeleton; row: number; align?: TableAlign }) {
  const end = align === 'end' ? 'ms-auto' : align === 'center' ? 'mx-auto' : '';
  if (type === 'number') return <Skeleton width={56} className={end} aria-hidden />;
  if (type === 'badge') return <Skeleton width={64} height={20} className={`rounded-full! ${end}`} aria-hidden />;
  if (type === 'avatar')
    return (
      <div aria-hidden className="flex items-center gap-8">
        <Skeleton shape="circle" className="size-24! shrink-0" />
        <Skeleton width={lineWidths[row]} />
      </div>
    );
  return <Skeleton width={lineWidths[row]} className={end} aria-hidden />;
}

export interface DataGridColumn<T extends DataGridRow> {
  id: string;
  header: ReactNode;
  /** Figma "Table Cell › Type": renders the cell. */
  cell: (row: T) => ReactNode;
  /**
   * Pixels. Required for pinned columns; the default width when resizing. Room that is left goes to the columns without
   * a width, or to the row header when every column has one. Plain text that does not fit ends with an ellipsis.
   */
  width?: number;
  minWidth?: number;
  align?: TableAlign;
  /** Figma "Table Cell › Sort". */
  allowsSorting?: boolean;
  /** Figma "Table Cell › Resize handle". */
  allowsResizing?: boolean;
  /** Figma "Table Cell › Pinned edge": the column stays in view while the grid scrolls sideways. Give pinned columns a `width`. */
  pinned?: 'start';
  /**
   * Lets people move the column: drag its header, press Alt + ← / → on it, or use its menu. It moves among the movable
   * columns next to it; a column without this keeps its place. Pinned columns move among the pinned ones.
   */
  allowsReordering?: boolean;
  /** Your own `MenuItem`s in the menu of the header, for example “Hide column”. */
  menu?: ReactNode;
  /** Double-click (or Enter / F2) edits the cell. `value` reads the current value as text. */
  editable?: { type: 'text' | 'select'; options?: string[]; value: (row: T) => string };
  /** Placeholder shape while `isLoading`: a text line (default), a short number, a pill or an avatar with a line. */
  skeleton?: DataGridSkeleton;
  /** Makes the column the row header (for assistive tech). */
  isRowHeader?: boolean;
  /** Text of the cell for export (`downloadCsv`). Columns without it are left out of the file. */
  exportValue?: (row: T) => string | number | null | undefined;
  /** Column name in the exported file when `header` is not plain text. */
  exportHeader?: string;
}

export interface DataGridPagination {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void /** "1–5 of 128 transactions". */;
  label?: ReactNode;
}

export interface DataGridProps<T extends DataGridRow>
  extends Pick<
    TableProps,
    'variant' | 'size' | 'header' | 'selectionMode' | 'disabledKeys' | 'maxHeight' | 'className' | 'aria-label'
  > {
  columns: DataGridColumn<T>[];
  rows: T[];
  /** Initially selected row ids (the grid keeps the selection itself and shows the bulk bar). */
  defaultSelectedKeys?: Iterable<Key>;
  onSelectionChange?: (keys: Selection) => void;
  sortDescriptor?: SortDescriptor;
  onSortChange?: (descriptor: SortDescriptor) => void;
  /** Ids of the columns in the order they are shown, for example one saved earlier. A column that is not in the list stays after its neighbour. */
  columnOrder?: string[];
  /** The order to start with, when the grid keeps the order itself. */
  defaultColumnOrder?: string[];
  /** Called with the ids of all columns in their new order when one has moved (`allowsReordering`). */
  onColumnOrderChange?: (order: string[]) => void;
  /** Ids of rows with children that start expanded. */
  defaultExpandedKeys?: Iterable<Key>;
  /** Figma "Toolbar": search, filters, view options above the grid. */
  toolbar?: ReactNode;
  /** Figma "Bulk actions": Buttons `sm` for the Action Bar that appears when rows are selected. */
  bulkActions?: ReactNode;
  /** Figma "Footer": count and Pagination. */
  pagination?: DataGridPagination;
  /** Figma "Feature = loading": skeleton rows and `aria-busy`. */
  isLoading?: boolean;
  /** Below this width (px of the grid's container) rows show as a list: the row-header column as the title, the other columns as label · value lines. Off by default. */
  listBelow?: number;
  /** Figma "Feature = empty": shown when there are no rows. */
  emptyState?: { title: ReactNode; description?: ReactNode; actions?: ReactNode };
  /** Rows across all pages. When every row on the page is selected and there are more, the bulk bar offers “Select all N”. */
  totalCount?: number;
  /** Called when “Select all N” is pressed: from then on the selection means every row that matches, not only this page. */
  onSelectAllMatching?: () => void;
  /**
   * Called when a row is pressed, or Enter is pressed on it: open its details. Links, buttons and checkboxes inside the
   * row keep their own press, and editable cells still edit. While rows are selected, a press selects instead.
   */
  onRowAction?: (row: T) => void;
  /**
   * From 101 rows on, only the rows in view are on the page, so a grid of thousands of rows stays fast. The browser's own
   * search and print see only those. This puts all of them on the page.
   */
  renderAllRows?: boolean;
  /** Called when an editable cell is committed. */
  onCellEdit?: (rowId: string, columnId: string, value: string) => void;
}

const EXPAND = '__expand';
/** Room for a column without a `width` before the grid starts to scroll sideways. */
const MIN_WIDTH = 120;

/** Parts of a row that answer a press or Enter themselves. */
const OWN_PRESS = 'a, button, input, select, textarea, [data-editable]';

/** The name of a column as text, for labels and messages. */
const columnName = <T extends DataGridRow>(c: DataGridColumn<T>) =>
  typeof c.header === 'string' ? c.header : (c.exportHeader ?? c.id);

/** Plain text gets an ellipsis; anything else lays itself out. */
function CellContent({ children }: { children: ReactNode }) {
  if (typeof children !== 'string' && typeof children !== 'number') return children;
  return (
    <span className="block truncate" title={String(children)}>
      {children}
    </span>
  );
}

/** A row as it is shown. */
interface FlatRow<T extends DataGridRow> {
  id: string;
  row: T;
  level: number;
  isOpen: boolean;
}

/** Rows that have not changed come back as the same objects from `known`, so that a long grid draws only the others again. */
function flatten<T extends DataGridRow>(
  rows: T[],
  open: Set<Key>,
  known: WeakMap<T, FlatRow<T>>,
  level = 0,
  into: FlatRow<T>[] = [],
) {
  for (const row of rows) {
    const isOpen = open.has(row.id);
    let flat = known.get(row);
    if (flat?.id !== row.id || flat.level !== level || flat.isOpen !== isOpen) {
      flat = { id: row.id, row, level, isOpen };
      known.set(row, flat);
    }
    into.push(flat);
    if (row.children && isOpen) flatten(row.children as T[], open, known, level + 1, into);
  }
  return into;
}

/** Id of the column that is being dragged. Read by the cells themselves: the rows of a long grid are not made again for it. */
const DraggedContext = createContext<string | undefined>(undefined);
const CellElement = forwardRef<HTMLTableCellElement, ComponentProps<'td'> & { column: string }>(function CellElement(
  { column, className, ...props },
  ref,
) {
  return <td {...props} ref={ref} className={cx(className, useContext(DraggedContext) === column && 'opacity-50')} />;
});

function EditCell<T extends DataGridRow>({
  row,
  col,
  onCommit,
}: {
  row: T;
  col: DataGridColumn<T>;
  onCommit: (rowId: string, colId: string, v: string) => void;
}) {
  const t = useMessages();
  const [editing, setEditing] = useState(false);
  const edit = col.editable!;
  const value = edit.value(row);
  const view = useRef<HTMLDivElement>(null);
  // The grid focuses the cell around this content, so the keys are heard there.
  useEffect(() => {
    const cell = view.current?.closest<HTMLElement>('[data-editable]');
    if (editing || !cell) return;
    const start = (e: globalThis.KeyboardEvent) => {
      if (e.target !== cell || (e.key !== 'F2' && e.key !== 'Enter')) return;
      e.preventDefault();
      e.stopPropagation();
      setEditing(true);
    };
    cell.addEventListener('keydown', start);
    return () => cell.removeEventListener('keydown', start);
  }, [editing]);
  const done = (v?: string) => {
    setEditing(false);
    if (v !== undefined && v !== value) onCommit(row.id, col.id, v);
  };
  const keys = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key !== 'Escape' && e.key !== 'Enter') return;
    // Back to the cell, so the arrow keys go on from here. Leaving the field saves, so Escape closes it first.
    const cell = e.currentTarget.closest<HTMLElement>('[data-editable]');
    if (e.key === 'Escape') flushSync(() => done());
    cell?.focus();
  };
  if (editing) {
    return edit.type === 'select' ? (
      <NativeSelect
        aria-label={t('dataGrid.edit', { column: String(col.header) })}
        size="sm"
        defaultValue={value}
        autoFocus
        onKeyDown={keys}
        onBlur={(e) => done(e.target.value)}
        onChange={(e) => done(e.target.value)}
      >
        {edit.options?.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </NativeSelect>
    ) : (
      <Input
        aria-label={t('dataGrid.edit', { column: String(col.header) })}
        size="sm"
        defaultValue={value}
        autoFocus
        onKeyDown={keys}
        onBlur={(e) => done(e.target.value)}
      />
    );
  }
  return (
    <div
      ref={view}
      className="-mx-4 min-h-24 rounded-8 px-4"
      title={t('dataGrid.editHint')}
      onDoubleClick={() => setEditing(true)}
    >
      <CellContent>{col.cell(row)}</CellContent>
    </div>
  );
}

/** True while the element is narrower than `px`. */
function useNarrower(px?: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!px || !el) return setOn(false);
    const ro = new ResizeObserver(([e]) => setOn(e.contentRect.width < px));
    ro.observe(el);
    return () => ro.disconnect();
  }, [px]);
  return { ref, on };
}

/** Narrow layout: one List View item per row. Expanded children show as plain rows; inline editing, sorting and resizing are table-only. */
function GridList<T extends DataGridRow>({
  columns,
  rows,
  isLoading,
  emptyState,
  selectionMode,
  selected,
  onSelect,
  onRowAction,
  renderAllRows,
  'aria-label': label,
}: {
  columns: DataGridColumn<T>[];
  rows: T[];
  isLoading?: boolean;
  emptyState?: DataGridProps<T>['emptyState'];
  selectionMode?: DataGridProps<T>['selectionMode'];
  selected: Selection;
  onSelect: (k: Selection) => void;
  onRowAction?: (key: Key) => void;
  renderAllRows?: boolean;
  'aria-label'?: string;
}) {
  const t = useMessages();
  const head = columns.find((c) => c.isRowHeader) ?? columns[0];
  const rest = columns.filter((c) => c !== head);
  if (isLoading)
    return (
      <div aria-busy className="flex flex-col gap-16 rounded-(--shape-data-grid-body) bg-primary p-16">
        {lineWidths.map((w, i) => (
          <div key={i} className="flex flex-col gap-8">
            <Skeleton width={w} aria-hidden />
            <Skeleton width="40%" aria-hidden />
          </div>
        ))}
      </div>
    );
  return (
    <ListView
      aria-label={label}
      items={rows}
      dependencies={[columns]}
      renderAllRows={renderAllRows}
      selectionMode={selectionMode}
      selectedKeys={selected}
      onSelectionChange={onSelect}
      onAction={onRowAction}
      renderEmptyState={() => (
        <div className="flex justify-center">
          <EmptyState
            variant="no-data"
            size="sm"
            title={emptyState?.title ?? t('common.noData')}
            description={emptyState?.description}
            actions={emptyState?.actions}
          />
        </div>
      )}
    >
      {(row) => (
        <ListView.Item
          id={row.id}
          textValue={String(head.exportValue?.(row) ?? row.id)}
          // The checkbox or radio lines up with the title, not with the middle of the whole row.
          className={cx('pt-12! [&>[role=gridcell]>span:first-child]:row-span-1', onRowAction && 'cursor-pointer!')}
        >
          <div className="col-start-3 row-start-1 min-w-0 text-p2 font-medium text-primary">{head.cell(row)}</div>
          {/* A phone gets a line per column, the value at the end. A wider row gets the columns side by side. */}
          <div className="@container col-start-3 row-start-2 min-w-0 pt-8 pb-4">
            <dl className="flex flex-col gap-4 text-p3 @[480px]:grid @[480px]:grid-cols-[repeat(auto-fit,minmax(100px,1fr))] @[480px]:gap-x-16 @[480px]:gap-y-12">
              {rest.map((c) => (
                <div
                  key={c.id}
                  className="flex min-w-0 items-baseline justify-between gap-16 @[480px]:flex-col @[480px]:items-start @[480px]:justify-start @[480px]:gap-4"
                >
                  <dt className="shrink-0 text-secondary">{c.exportHeader ?? c.header}</dt>
                  <dd className="min-w-0 break-words text-end text-primary @[480px]:max-w-full @[480px]:text-start">
                    {c.cell(row)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </ListView.Item>
      )}
    </ListView>
  );
}

/**
 * Figma Data Grid: a Table with data-grid behaviour on top. Selection and sorting come from the Table; the grid adds column resizing,
 * pinned columns, columns that can be moved, expandable rows, inline editing, a toolbar, a pagination footer, bulk actions and empty / loading states.
 */
export function DataGrid<T extends DataGridRow>({
  columns: columnsProp,
  rows,
  defaultSelectedKeys,
  onSelectionChange,
  columnOrder,
  defaultColumnOrder,
  onColumnOrderChange,
  defaultExpandedKeys,
  toolbar,
  bulkActions,
  pagination,
  isLoading,
  emptyState,
  onCellEdit,
  onRowAction,
  selectionMode,
  totalCount,
  onSelectAllMatching,
  listBelow,
  renderAllRows,
  className,
  ...props
}: DataGridProps<T>) {
  const t = useMessages();
  const narrow = useNarrower(listBelow);
  const [selected, setSelected] = useState<Selection>(new Set(defaultSelectedKeys));
  const [open, setOpen] = useState<Set<Key>>(new Set(defaultExpandedKeys));
  const [allMatching, setAllMatching] = useState(false);
  const [ownOrder, setOwnOrder] = useState(defaultColumnOrder);
  const [moved, setMoved] = useState('');
  const order = columnOrder ?? ownOrder;
  const columns = useMemo(() => orderColumns(columnsProp, order), [columnsProp, order]);
  const [known] = useState(() => new WeakMap<T, FlatRow<T>>());
  const flat = flatten(rows, open, known);
  const [rowWindow] = useState(() => new RowWindow());
  const isLong = flat.length > WHOLE_UP_TO && !renderAllRows && !isLoading;
  const expandable = rows.some((r) => r.children?.length);
  const resizable = columns.some((c) => c.allowsResizing);
  const pinnedCols = columns.filter((c) => c.pinned);
  const pageAll = selected === 'all' || (flat.length > 0 && selected.size === flat.length);
  const count = allMatching && totalCount ? totalCount : selected === 'all' ? flat.length : selected.size;
  const offerAll = !allMatching && pageAll && totalCount !== undefined && totalCount > flat.length;
  const select = (k: Selection) => {
    setSelected(k);
    setAllMatching(false);
    onSelectionChange?.(k);
  };
  const selectable = selectionMode && selectionMode !== 'none';
  // Left offsets of pinned columns: selection (48) and expand (48) columns first, then the widths of earlier pinned columns.
  const base = (selectable ? 48 : 0) + (expandable ? 48 : 0);
  const pin = (c: DataGridColumn<T>) => {
    if (!c.pinned) return {};
    const left = base + pinnedCols.slice(0, pinnedCols.indexOf(c)).reduce((n, p) => n + (p.width ?? 0), 0);
    return { left };
  };
  const lastPinned = pinnedCols[pinnedCols.length - 1];
  const pinClass = (c: DataGridColumn<T>, head?: boolean) =>
    c.pinned
      ? `sticky ${head ? 'z-3' : 'z-1'} ${c === lastPinned ? 'border-e border-primary group-data-scrolled-x/scroll:shadow-[6px_0_8px_-4px_rgb(0_0_0/0.12)]' : ''}`
      : '';
  const hasPin = pinnedCols.length > 0;
  // Column widths hold only in a fixed table layout. A resizable table brings its own.
  // With only a part of the rows on the page, widths by the content would change on the way down.
  const hasWidths = !resizable && (isLong || columns.some((c) => c.width));
  // One column must take the room that is left, or the browser stretches all of them, checkboxes too.
  const filler = columns.every((c) => c.width) ? (columns.find((c) => c.isRowHeader) ?? columns[0]) : undefined;
  const columnStyle = (c: DataGridColumn<T>) => ({
    ...pin(c),
    ...(hasWidths && c !== filler && { width: c.width }),
  });
  const minWidth = base + columns.reduce((n, c) => n + (c.width ?? c.minWidth ?? MIN_WIDTH), 0);

  const commit = useRef(onCellEdit);
  useEffect(() => {
    commit.current = onCellEdit;
  });

  // Where the last press or key press began.
  const pressedOn = useRef<EventTarget>(null);
  const rowAction =
    onRowAction && !isLoading
      ? (key: Key) => {
          if (pressedOn.current instanceof Element && pressedOn.current.closest(OWN_PRESS)) return;
          const row = flat.find((f) => f.row.id === key)?.row;
          if (row) onRowAction(row);
        }
      : undefined;
  const trackPress = (e: SyntheticEvent) => {
    pressedOn.current = e.target;
  };

  const movable = columns.some((c) => c.allowsReordering);
  const move = (id: string, to: number) => {
    const order = moveColumn(columns, id, to);
    setOwnOrder(order);
    onColumnOrderChange?.(order);
    const column = columnName(columns.find((c) => c.id === id)!);
    setMoved(t('dataGrid.columnMoved', { column, index: to + 1, total: columns.length }));
  };
  const columnDrag = useColumnDrag({
    ids: columns.map((c) => c.id),
    range: (id) => moveRange(columns, id),
    onMove: move,
  });
  const dragged = columns.find((c) => c.id === columnDrag.dragged);
  const moveByKey = (e: KeyboardEvent) => {
    if (!e.altKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    const id = (e.target as Element).closest<HTMLElement>('th[data-column]')?.dataset.column;
    const range = id && moveRange(columns, id);
    if (!id || !range) return;
    // Also at the end of the way: Alt + ← would leave the page in some browsers.
    e.preventDefault();
    e.stopPropagation();
    const to = columns.findIndex((c) => c.id === id) + (e.key === 'ArrowLeft' ? -1 : 1);
    if (to >= range.first && to <= range.last) move(id, to);
  };
  const columnMenu = (c: DataGridColumn<T>, at: number) => {
    const range = moveRange(columns, c.id);
    // Sorting alone needs no menu: a press on the header does it.
    if (!range && !c.menu) return undefined;
    const { sortDescriptor, onSortChange } = props;
    return (
      <ColumnMenu
        column={columnName(c)}
        sort={
          c.allowsSorting
            ? {
                direction: sortDescriptor?.column === c.id ? sortDescriptor.direction : undefined,
                onChange: (direction) => onSortChange?.({ column: c.id, direction }),
              }
            : undefined
        }
        move={range && { at, ...range, onMove: (to) => move(c.id, to) }}
      >
        {c.menu}
      </ColumnMenu>
    );
  };

  const footerText = [count > 0 ? t('common.selectedCount', { count }) : null, pagination?.label]
    .filter(Boolean)
    .join(' · ');

  return (
    <div
      ref={narrow.ref}
      className="flex flex-col gap-12"
      onPointerDownCapture={trackPress}
      onKeyDownCapture={trackPress}
    >
      {toolbar && <div className="flex items-center gap-8">{toolbar}</div>}
      {narrow.on ? (
        <GridList
          columns={columns}
          rows={flat.map((f) => f.row)}
          isLoading={isLoading}
          emptyState={emptyState}
          selectionMode={selectionMode}
          selected={selected}
          onSelect={select}
          onRowAction={rowAction}
          renderAllRows={renderAllRows}
          aria-label={props['aria-label']}
        />
      ) : (
        <div
          ref={columnDrag.wrapper}
          className={cx('relative', dragged && 'cursor-grabbing [&_table]:pointer-events-none')}
          // In the capture phase: a header that sorts keeps the event to itself.
          onPointerDownCapture={movable ? columnDrag.onPointerDown : undefined}
          onKeyDownCapture={movable ? moveByKey : undefined}
        >
          <DraggedContext.Provider value={dragged?.id}>
            <WindowedRows rows={rowWindow} isOff={renderAllRows}>
              {' '}
              <Table
                {...props}
                selectionMode={selectionMode}
                selectedKeys={selected}
                onSelectionChange={select}
                onRowAction={rowAction}
                className={cx(hasWidths && '[&_table]:table-fixed', className)}
                isResizable={resizable}
                pinSelection={hasPin}
                minWidth={hasPin || hasWidths ? minWidth : undefined}
                aria-busy={isLoading || undefined}
                render={
                  isLong
                    ? (table) => <table {...(table as ComponentProps<'table'>)} aria-rowcount={flat.length + 1} />
                    : undefined
                }
                footer={
                  pagination && (
                    <Table.Footer
                      pagination={
                        <Pagination
                          size="sm"
                          page={pagination.page}
                          pageCount={pagination.pageCount}
                          onPageChange={pagination.onPageChange}
                          aria-label={t('dataGrid.pagination')}
                        />
                      }
                    >
                      {footerText}
                    </Table.Footer>
                  )
                }
              >
                <Table.Header>
                  {expandable && (
                    <Table.Column id={EXPAND} width={48} minWidth={48} className="w-48">
                      <span className="sr-only">{t('common.expand')}</span>
                    </Table.Column>
                  )}
                  {columns.map((c, i) => (
                    <Table.Column
                      key={c.id}
                      id={c.id}
                      isRowHeader={c.isRowHeader}
                      align={c.align}
                      allowsSorting={c.allowsSorting}
                      allowsResizing={c.allowsResizing}
                      defaultWidth={c.width}
                      minWidth={c.minWidth}
                      action={columnMenu(c, i)}
                      data-column={c.id}
                      className={cx(
                        pinClass(c, true),
                        moveRange(columns, c.id) && 'cursor-grab select-none',
                        c === dragged && 'opacity-50',
                      )}
                      style={columnStyle(c)}
                    >
                      {c.header}
                    </Table.Column>
                  ))}
                </Table.Header>
                <Table.Body
                  items={isLoading ? undefined : flat}
                  // A short grid makes its rows again every time. A long one only for a new row object or new columns.
                  dependencies={isLong ? [columns, base, hasWidths, resizable, !!rowAction, t] : [{}]}
                  renderEmptyState={() => (
                    <div className="flex justify-center rounded-(--shape-data-grid-body) bg-primary">
                      <EmptyState
                        variant="no-data"
                        size="sm"
                        title={emptyState?.title ?? t('common.noData')}
                        description={emptyState?.description}
                        actions={emptyState?.actions}
                      />
                    </div>
                  )}
                >
                  {isLoading
                    ? [0, 1, 2, 3, 4].map((i) => (
                        <Table.Row key={i} id={`skeleton-${i}`}>
                          {columns.map((c) => (
                            <Table.Cell key={c.id} align={c.align}>
                              {c.isRowHeader && <span className="sr-only">{t('common.loading')}</span>}
                              <CellSkeleton type={c.skeleton} row={i} align={c.align} />
                            </Table.Cell>
                          ))}
                        </Table.Row>
                      ))
                    : ({ row, level, isOpen }: FlatRow<T>) => (
                        <Table.Row id={row.id} aria-level={level + 1} className={rowAction && 'cursor-pointer!'}>
                          {expandable && (
                            <Table.Cell className="pe-0">
                              {row.children?.length ? (
                                <IconButton
                                  variant="ghost"
                                  size="sm"
                                  aria-label={t(isOpen ? 'dataGrid.collapseRow' : 'dataGrid.expandRow')}
                                  aria-expanded={isOpen}
                                  icon={
                                    <CaretRight
                                      className={`transition-transform duration-(--duration-fast) motion-reduce:transition-none ${isOpen ? 'rotate-90' : ''}`}
                                    />
                                  }
                                  onPress={() =>
                                    setOpen((s) => {
                                      const n = new Set(s);
                                      n.has(row.id) ? n.delete(row.id) : n.add(row.id);
                                      return n;
                                    })
                                  }
                                />
                              ) : null}
                            </Table.Cell>
                          )}
                          {columns.map((c, i) => (
                            <Table.Cell
                              key={c.id}
                              align={c.align}
                              data-editable={c.editable ? '' : undefined}
                              render={
                                movable
                                  ? (cell) => <CellElement {...(cell as ComponentProps<'td'>)} column={c.id} />
                                  : undefined
                              }
                              // Fixed columns: content that does not fit is cut, not laid over the next cell.
                              className={cx((hasWidths || resizable) && 'overflow-hidden', pinClass(c))}
                              style={{
                                ...pin(c),
                                ...(i === 0 && level > 0 ? { paddingInlineStart: 16 + level * 40 } : {}),
                              }}
                            >
                              {c.editable ? (
                                <EditCell row={row} col={c} onCommit={(r, col, v) => commit.current?.(r, col, v)} />
                              ) : (
                                <CellContent>{c.cell(row)}</CellContent>
                              )}
                            </Table.Cell>
                          ))}
                        </Table.Row>
                      )}
                </Table.Body>
              </Table>
            </WindowedRows>
          </DraggedContext.Provider>
          {dragged && (
            <>
              <div
                ref={columnDrag.line}
                aria-hidden
                className="pointer-events-none invisible absolute inset-s-0 top-0 z-4 w-2 rounded-full bg-accent forced-highlight"
              />
              <div
                ref={columnDrag.ghost}
                aria-hidden
                className="pointer-events-none invisible absolute inset-s-0 top-0 z-4 flex max-w-240 items-center rounded-(--shape-table-body) border border-secondary bg-overlay px-16 text-p3 font-medium text-primary shadow-3 forced-edge"
              >
                <span className="truncate">{dragged.header}</span>
              </div>
            </>
          )}
          {movable && (
            <span role="status" className="sr-only">
              {moved}
            </span>
          )}
        </div>
      )}
      {narrow.on && pagination && (
        <div className="flex flex-wrap items-center justify-between gap-8 px-4 text-p3 text-secondary">
          <span>{footerText}</span>
          <Pagination
            size="sm"
            page={pagination.page}
            pageCount={pagination.pageCount}
            onPageChange={pagination.onPageChange}
            aria-label={t('dataGrid.pagination')}
          />
        </div>
      )}
      {count > 0 && bulkActions && (
        <div className="flex justify-center">
          <ActionBar selectedCount={count} onClear={() => select(new Set())}>
            {offerAll && (
              <Button
                size="sm"
                variant="ghost"
                onPress={() => {
                  setAllMatching(true);
                  onSelectAllMatching?.();
                }}
              >
                {t('dataGrid.selectAll', { count: totalCount ?? 0 })}
              </Button>
            )}
            {bulkActions}
          </ActionBar>
        </div>
      )}
    </div>
  );
}
