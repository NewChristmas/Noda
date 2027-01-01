import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from 'react';
import {
  Cell as AriaCell,
  Column as AriaColumn,
  ColumnResizer,
  ResizableTableContainer,
  Row as AriaRow,
  Table as AriaTable,
  TableBody as AriaTableBody,
  TableHeader as AriaTableHeader,
  composeRenderProps,
  useTableOptions,
  type CellProps as AriaCellProps,
  type ColumnProps as AriaColumnProps,
  type RowProps as AriaRowProps,
  type TableBodyProps as AriaTableBodyProps,
  type TableHeaderProps as AriaTableHeaderProps,
  type TableProps as AriaTableProps,
} from 'react-aria-components';
import { ArrowDown, ArrowUp, CaretUpDown } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { Checkbox } from '../Checkbox/Checkbox';
import { EmptyState } from '../EmptyState/EmptyState';
import { ScrollBar } from '../Scroll/ScrollBar';
import { cx } from '../../utils/cx';
import { useWindowedRow } from '../../utils/windowedRows';

export type TableVariant = 'plain' | 'striped' | 'grouped';
export type TableSize = 'sm' | 'md' | 'lg';
export type TableHeaderSize = 'default' | 'compact';
export type TableAlign = 'start' | 'center' | 'end';

interface Ctx {
  size: TableSize;
  header: TableHeaderSize;
  pinSelection?: boolean;
}
const TableContext = createContext<Ctx>({ size: 'md', header: 'default' });

export interface TableProps extends Omit<AriaTableProps, 'className' | 'children'> {
  /** Figma "Variant": plain dividers, striped rows, or grouped rows under group heading rows (`Table.GroupRow`). */
  variant?: TableVariant;
  /** Figma "Size": row height, sm 40, md 48, lg 56. */
  size?: TableSize;
  /** Figma "Header": `compact` makes the header row 32 high instead of 44. */
  header?: TableHeaderSize;
  /** Figma "Footer": usually a `Table.Footer` with the count and a Pagination. */
  footer?: ReactNode;
  /** Makes the body scroll under a sticky header: the max height of the scroll area. */
  maxHeight?: number | string;
  /** Minimum width of the table in px: wider than the container, it scrolls sideways. */
  minWidth?: number;
  /** Keeps the selection column in view while the table scrolls sideways (use with pinned columns). */
  pinSelection?: boolean;
  /** Lets columns with `allowsResizing` be resized (wraps the table in a `ResizableTableContainer`). */
  isResizable?: boolean;
  children?: ReactNode;
  className?: string;
}

const rowHeight: Record<TableSize, string> = { sm: 'h-40', md: 'h-48', lg: 'h-56' };
const headHeight: Record<TableHeaderSize, string> = { default: 'h-44', compact: 'h-32' };
const headPixels: Record<TableHeaderSize, number> = { default: 44, compact: 32 };
const alignClass: Record<TableAlign, string> = { start: 'text-start', center: 'text-center', end: 'text-end' };
const justify: Record<TableAlign, string> = { start: 'justify-start', center: 'justify-center', end: 'justify-end' };

// Rounds the corners of the body card (first and last row) with the shape token.
const body = cx(
  '[&_tbody>tr:first-child>td:first-child]:rounded-tl-(--shape-table-body)',
  '[&_tbody>tr:first-child>td:last-child]:rounded-tr-(--shape-table-body)',
  '[&_tbody>tr:last-child>td:first-child]:rounded-bl-(--shape-table-body)',
  '[&_tbody>tr:last-child>td:last-child]:rounded-br-(--shape-table-body)',
  '[&_tbody>tr:last-child>td]:border-b-0',
);
// The header row sits on the container card: its outer cells follow the card's inner curve so nothing pokes past the rounded edge.
// With maxHeight the scroller is round instead, or the rows under the header would show in its corners.
const headCorners = cx(
  '[&_thead>tr>th:first-child]:rounded-tl-[calc(var(--shape-table-container)-4px)]',
  '[&_thead>tr>th:last-child]:rounded-tr-[calc(var(--shape-table-container)-4px)]',
);

/** Tracks whether the scroller can still scroll sideways at each edge (drives the end fade and the pinned-column shadow), and whether it scrolls down. */
function useScrollX() {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: false, end: false, down: false });
  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const start = el.scrollLeft > 1;
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    const down = el.scrollHeight > el.clientHeight + 1;
    setEdge((e) => (e.start === start && e.end === end && e.down === down ? e : { start, end, down }));
  }, []);
  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (ref.current) {
      ro.observe(ref.current);
      if (ref.current.firstElementChild) ro.observe(ref.current.firstElementChild);
    }
    return () => ro.disconnect();
  }, [measure]);
  return { ref, edge, measure };
}

const never = () => () => {};
/** True in Firefox, whose native scrollbar can't start its track under the header. */
const useOwnBars = () =>
  useSyncExternalStore(
    never,
    () => !CSS.supports('selector(::-webkit-scrollbar)'),
    () => false,
  );

/** Figma Table: header, rows of typed cells, selection, sorting and a footer. Build it from `Table.Header`, `Table.Column`, `Table.Body`, `Table.Row` and `Table.Cell`. */
export function Table({
  variant = 'plain',
  size = 'md',
  header = 'default',
  footer,
  maxHeight,
  minWidth,
  isResizable,
  pinSelection,
  children,
  className = '',
  ...props
}: TableProps) {
  const table = (
    <AriaTable
      {...props}
      style={{ minWidth }}
      className={`w-full border-separate border-spacing-0 outline-none ${body} ${maxHeight ? '' : headCorners} ${variant === 'striped' ? '[&_tbody>tr:nth-child(even)>td]:bg-secondary' : ''}`}
    >
      {children}
    </AriaTable>
  );
  const { ref, edge, measure } = useScrollX();
  // The same object while nothing in it changes: every cell reads it.
  const context = useMemo(() => ({ size, header, pinSelection }), [size, header, pinSelection]);
  // With maxHeight the vertical scrollbar starts under the sticky header. Chrome and Safari can do it with their native bar, Firefox gets the bars of Scroll.
  const ownBars = useOwnBars() && maxHeight !== undefined;
  const scroller = useCallback(() => ref.current, [ref]);
  // Fade the edge that has more to scroll to (the ScrollShadow technique); the start edge is left alone when pinned columns cover it.
  const fadeStart = edge.start && !pinSelection ? 'transparent' : 'black';
  const mask =
    edge.start || edge.end
      ? `linear-gradient(to right, ${fadeStart}, black 40px, black calc(100% - 40px), ${edge.end ? 'transparent' : 'black'})`
      : undefined;
  // While the table scrolls sideways, pb-12 keeps the sideways scrollbar below the last row, off the rounded corners of the body card. The Firefox rule styles its native bar, used without maxHeight.
  const scroll = cx(
    'group/scroll overflow-auto',
    ownBars
      ? cx('min-h-0 [scrollbar-width:none]', edge.down && 'me-10', (edge.start || edge.end) && 'mb-10')
      : '[@supports(not_selector(::-webkit-scrollbar))]:[scrollbar-color:var(--border-color-strong)_transparent] [@supports(not_selector(::-webkit-scrollbar))]:[scrollbar-width:thin]',
    minWidth && (edge.start || edge.end) && 'pb-12',
    maxHeight &&
      cx(
        'rounded-t-[calc(var(--shape-table-container)-4px)]',
        '[&::-webkit-scrollbar]:w-10 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-(--border-color-strong)',
        header === 'compact' ? '[&::-webkit-scrollbar-track]:mt-32' : '[&::-webkit-scrollbar-track]:mt-44',
      ),
  );
  return (
    <TableContext.Provider value={context}>
      <div
        data-surface="secondary"
        className={`rounded-(--shape-table-container) bg-secondary p-4 forced-edge ${className}`}
      >
        {/* The box around the bars has the max height, so they count towards it like native ones. */}
        <div
          className={ownBars ? 'relative flex flex-col [--scrollbar-thumb:var(--border-color-strong)]' : 'contents'}
          style={ownBars ? { maxHeight } : undefined}
        >
          {isResizable ? (
            <ResizableTableContainer
              ref={ref}
              onScroll={measure}
              data-scrolled-x={edge.start || undefined}
              className={scroll}
              style={{ maxHeight: ownBars ? undefined : maxHeight, maskImage: mask, WebkitMaskImage: mask }}
            >
              {table}
            </ResizableTableContainer>
          ) : (
            <div
              ref={ref}
              onScroll={measure}
              data-scrolled-x={edge.start || undefined}
              className={scroll}
              style={{ maxHeight: ownBars ? undefined : maxHeight, maskImage: mask, WebkitMaskImage: mask }}
            >
              {table}
            </div>
          )}
          {ownBars && (
            <>
              <ScrollBar scroller={scroller} orientation="vertical" start={headPixels[header]} />
              <ScrollBar scroller={scroller} orientation="horizontal" />
            </>
          )}
        </div>
        {footer}
      </div>
    </TableContext.Provider>
  );
}

function Header({
  children,
  ...props
}: Omit<AriaTableHeaderProps<object>, 'children' | 'columns'> & { children?: ReactNode }) {
  const { selectionBehavior, selectionMode } = useTableOptions();
  const { header, pinSelection } = useContext(TableContext);
  return (
    <AriaTableHeader {...props}>
      {selectionBehavior === 'toggle' && (
        <AriaColumn
          width={48}
          minWidth={48}
          className={`sticky top-0 ${pinSelection ? 'left-0 z-3' : 'z-2'} w-48 bg-secondary ps-16 text-start ${headHeight[header]}`}
        >
          {/* Not inline, or the space for descenders lifts the box above the middle of the row. */}
          {selectionMode === 'multiple' && (
            <div className="flex">
              <Checkbox slot="selection" size="sm" />
            </div>
          )}
        </AriaColumn>
      )}
      {children}
    </AriaTableHeader>
  );
}

export interface TableColumnProps extends Omit<AriaColumnProps, 'className'> {
  /** Text alignment: numbers and their headers go to the end. */
  align?: TableAlign;
  /** Figma "Resize handle": shows a drag handle; needs `isResizable` on the table. */
  allowsResizing?: boolean;
  /** A small button next to the text, for example one that opens a menu of the column. The → key reaches it from the header. */
  action?: ReactNode;
  className?: string;
}

/** Figma "Header" cell. `allowsSorting` is Figma "Sort"; `allowsResizing` is "Resize handle" (needs `isResizable` on the table). */
function Column({ align = 'start', className = '', children, allowsResizing, action, ...props }: TableColumnProps) {
  const { header } = useContext(TableContext);
  const labelId = useId();
  // The button is part of the header cell, so without this its label would be read as part of the column's name.
  const named: Partial<AriaColumnProps> = action
    ? { focusMode: 'cell', render: (cell) => <th {...(cell as ComponentProps<'th'>)} aria-labelledby={labelId} /> }
    : {};
  return (
    <AriaColumn
      {...named}
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'group/col sticky top-0 z-1 relative bg-secondary px-16 text-p3 font-medium text-secondary outline-none',
          'data-focus-visible:focus-ring-inset',
          headHeight[header],
          alignClass[align],
          cn,
        ),
      )}
    >
      {composeRenderProps(children, (kids, { allowsSorting, sortDirection }) => (
        <>
          <span className={`flex items-center gap-4 ${justify[align]}`}>
            {action && align === 'end' && <span className="-ms-8 flex">{action}</span>}
            <span id={action ? labelId : undefined} className="truncate">
              {kids}
            </span>
            {allowsSorting && (
              <span
                aria-hidden
                className={`shrink-0 [&_svg]:size-12 ${sortDirection ? 'text-icon-primary' : 'text-icon-tertiary'}`}
              >
                {sortDirection === 'ascending' ? (
                  <ArrowUp />
                ) : sortDirection === 'descending' ? (
                  <ArrowDown />
                ) : (
                  <CaretUpDown />
                )}
              </span>
            )}
            {action && align !== 'end' && <span className="-me-8 flex">{action}</span>}
          </span>
          {allowsResizing && (
            <ColumnResizer className="absolute top-1/2 right-0 h-16 w-2 -translate-y-1/2 cursor-col-resize rounded-80 bg-(--border-color-strong) opacity-0 transition-opacity duration-(--duration-fast) group-hover/col:opacity-100 data-resizing:opacity-100 data-focus-visible:opacity-100 motion-reduce:transition-none" />
          )}
        </>
      ))}
    </AriaColumn>
  );
}

function Body<T extends object>({ renderEmptyState, ...props }: AriaTableBodyProps<T>) {
  const t = useMessages();
  return (
    <AriaTableBody
      {...props}
      renderEmptyState={
        renderEmptyState ??
        (() => (
          <div className="flex justify-center rounded-(--shape-table-body) bg-primary">
            <EmptyState variant="no-data" size="sm" title={t('common.noData')} />
          </div>
        ))
      }
    />
  );
}

export interface TableRowProps<T extends object = object>
  extends Omit<AriaRowProps<T>, 'className' | 'children' | 'columns'> {
  children?: ReactNode;
  className?: string;
}

/** A row of a long Data Grid also says which one it is: the rows around it may not be on the page. */
const RowElement = forwardRef<HTMLTableRowElement, ComponentProps<'tr'>>(function RowElement(props, ref) {
  return <tr {...props} {...useWindowedRow(ref)} />;
});

/** Figma "Table Row": `selectedKeys` on the table is "State = selected", `disabledKeys` is "disabled". A selection cell is added when the table is selectable. */
function Row<T extends object>({ children, className = '', ...props }: TableRowProps<T>) {
  const { selectionBehavior } = useTableOptions();
  const { pinSelection } = useContext(TableContext);
  return (
    <AriaRow
      render={(row) => <RowElement {...(row as ComponentProps<'tr'>)} />}
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'group/row cursor-default outline-none',
          'data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 data-focus-visible:outline-(color:--border-color-focus)',
          cn,
        ),
      )}
    >
      {selectionBehavior === 'toggle' && (
        <Cell className={`w-48 pe-0 ${pinSelection ? 'sticky left-0 z-1' : ''}`}>
          <div className="flex">
            <Checkbox slot="selection" size="sm" />
          </div>
        </Cell>
      )}
      {children}
    </AriaRow>
  );
}

export interface TableCellProps extends Omit<AriaCellProps, 'className'> {
  align?: TableAlign;
  className?: string;
}

/** Figma "Table Cell": put text, an Avatar, a Badge, a Progress, a Switch, an input… inside. */
function Cell({ align = 'start', className = '', ...props }: TableCellProps) {
  const { size } = useContext(TableContext);
  return (
    <AriaCell
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'border-b border-secondary bg-primary px-16 text-p2 text-primary outline-none',
          // Selected rows: accent-subtle in light; in dark it equals the card colour, so the row steps up to accent-muted to stay visible.
          'group-data-hovered/row:state-hover group-data-selected/row:bg-accent-subtle group-data-selected/row:forced-highlight dark:group-data-selected/row:bg-accent-muted group-data-disabled/row:opacity-50',
          'transition-[background-color] duration-(--duration-fast) ease-(--ease-standard) motion-reduce:transition-none',
          'data-focus-visible:focus-ring-inset',
          rowHeight[size],
          alignClass[align],
          cn,
        ),
      )}
    />
  );
}

/** Heading row of a group in the `grouped` variant. Span it over every column and keep its id in `disabledKeys` when the table is selectable. */
function GroupRow({ id, colSpan, children }: { id: string; colSpan: number; children: ReactNode }) {
  const { selectionBehavior } = useTableOptions();
  return (
    <AriaRow id={id} className="pointer-events-none">
      <AriaCell
        colSpan={colSpan + (selectionBehavior === 'toggle' ? 1 : 0)}
        className="h-32 bg-primary px-16 py-8 text-p3 text-secondary [tr:first-child>&]:rounded-t-(--shape-table-body)"
      >
        {children}
      </AriaCell>
    </AriaRow>
  );
}

export interface TableFooterProps {
  /** Left side: "1 selected · 1–5 of 48". */
  children?: ReactNode;
  /** Right side: a `Pagination size="sm"`. */
  pagination?: ReactNode;
}

/** Figma "Footer": count on the left, Pagination on the right. */
function Footer({ children, pagination }: TableFooterProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-16 gap-y-8 px-16 py-8 text-p3 text-secondary">
      <div aria-live="polite" className="min-w-0 break-words">
        {children}
      </div>
      {pagination && <div className="min-w-0">{pagination}</div>}
    </div>
  );
}

Table.Header = Header;
Table.Column = Column;
Table.Body = Body;
Table.Row = Row;
Table.Cell = Cell;
Table.GroupRow = GroupRow;
Table.Footer = Footer;
