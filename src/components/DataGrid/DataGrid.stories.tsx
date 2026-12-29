import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import type { SortDescriptor } from 'react-aria-components';
import { DownloadSimple, ShareNetwork, Trash } from 'lucevias';
import { Avatar } from '../Avatar/Avatar';
import { Badge, type BadgeColor } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { SearchField } from '../SearchField/SearchField';
import { DataGrid, type DataGridColumn, type DataGridRow } from './DataGrid';
import { downloadCsv } from './csv';

interface Payment extends DataGridRow {
  merchant: string;
  sub: string;
  category: string;
  status: 'Completed' | 'Pending' | 'Refunded' | 'Failed';
  amount: number;
  date: string;
  time: string;
  children?: Payment[];
}
const PaymentGrid = DataGrid<Payment>;
type Grid = ComponentProps<typeof PaymentGrid>;

const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
const statusColor: Record<Payment['status'], BadgeColor> = {
  Completed: 'success',
  Pending: 'warning',
  Refunded: 'default',
  Failed: 'danger',
};

const payments: Payment[] = [
  {
    id: 'coffee',
    merchant: 'Coffee Lab',
    sub: 'Cafe · •• 4821',
    category: 'Food & drink',
    status: 'Completed',
    amount: 12.4,
    date: 'Nov 8',
    time: '09:45',
  },
  {
    id: 'uber',
    merchant: 'Uber',
    sub: 'Ride · •• 4821',
    category: 'Transport',
    status: 'Pending',
    amount: 24.1,
    date: 'Nov 8',
    time: '08:10',
  },
  {
    id: 'spotify',
    merchant: 'Spotify',
    sub: 'Subscription',
    category: 'Entertainment',
    status: 'Completed',
    amount: 9.99,
    date: 'Nov 7',
    time: '12:00',
  },
  {
    id: 'amazon',
    merchant: 'Amazon',
    sub: 'Order #4410',
    category: 'Shopping',
    status: 'Refunded',
    amount: 58,
    date: 'Nov 6',
    time: '18:30',
  },
  {
    id: 'apple',
    merchant: 'Apple Store',
    sub: 'Online',
    category: 'Electronics',
    status: 'Failed',
    amount: 1299,
    date: 'Nov 5',
    time: '10:02',
  },
];

const merchantCell = (p: Payment) => (
  <div className="flex items-center gap-12 py-4">
    <Avatar name={p.merchant} size={32} />
    <div className="flex min-w-0 flex-col">
      <span className="truncate text-p2 font-medium">{p.merchant}</span>
      <span className="truncate text-p3 text-secondary">{p.sub}</span>
    </div>
  </div>
);

const columns: DataGridColumn<Payment>[] = [
  {
    id: 'merchant',
    header: 'Merchant',
    cell: merchantCell,
    isRowHeader: true,
    skeleton: 'avatar',
    allowsSorting: true,
    width: 240,
  },
  { id: 'category', header: 'Category', cell: (p) => p.category, width: 160 },
  {
    id: 'status',
    header: 'Status',
    cell: (p) => (
      <Badge size="sm" color={statusColor[p.status]}>
        {p.status}
      </Badge>
    ),
    width: 130,
    skeleton: 'badge',
  },
  {
    id: 'amount',
    header: 'Amount',
    cell: (p) => money(p.amount),
    align: 'end',
    skeleton: 'number',
    allowsSorting: true,
    width: 120,
  },
  {
    id: 'date',
    header: 'Date',
    cell: (p) => (
      <div className="flex flex-col">
        <span>{p.date}</span>
        <span className="text-p3 text-secondary">{p.time}</span>
      </div>
    ),
    width: 100,
  },
];

const meta = {
  title: 'Data Display/Data Grid',
  component: PaymentGrid,
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div className="w-[820px] max-w-full">
        <Story />
      </div>
    ),
  ],
  args: {
    'aria-label': 'Payments',
    columns,
    rows: payments,
    selectionMode: 'multiple',
    size: 'md',
    variant: 'plain',
    header: 'default',
  },
  argTypes: {
    selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    variant: { control: 'inline-radio', options: ['plain', 'striped'] },
    header: { control: 'inline-radio', options: ['default', 'compact'] },
    columns: { control: false },
    rows: { control: false },
  },
} satisfies Meta<typeof PaymentGrid>;
export default meta;
type Story = StoryObj<typeof meta>;

function Sortable(args: Grid) {
  const [sort, setSort] = useState<SortDescriptor>({ column: 'amount', direction: 'descending' });
  const [page, setPage] = useState(1);
  const rows = [...payments].sort(
    (a, b) =>
      (sort.column === 'merchant' ? a.merchant.localeCompare(b.merchant) : a.amount - b.amount) *
      (sort.direction === 'descending' ? -1 : 1),
  );
  return (
    <PaymentGrid
      {...args}
      rows={rows}
      sortDescriptor={sort}
      onSortChange={setSort}
      pagination={{
        page,
        pageCount: 26,
        onPageChange: setPage,
        label: `${(page - 1) * 5 + 1}–${page * 5} of 128 transactions`,
      }}
    />
  );
}

export const Playground: Story = {
  args: { toolbar: <SearchField aria-label="Search payments" className="w-[240px]" /> },
  render: (args) => <Sortable {...args} />,
};

/** Compact, fully visible version for the docs Hero. */
export const Preview: Story = {
  args: {
    selectionMode: 'none',
    size: 'sm',
    rows: payments.slice(0, 3),
    columns: [columns[0], columns[2], columns[3]].map((c) => ({
      ...c,
      width: undefined,
    })) satisfies DataGridColumn<Payment>[],
  },
};

export const Pinned: Story = {
  args: {
    columns: [
      { ...columns[0], pinned: 'start' },
      { id: 'category', header: 'Category', cell: (p) => p.category, width: 260 },
      { id: 'status', header: 'Status', cell: (p) => p.status, width: 260 },
      { id: 'amount', header: 'Amount', cell: (p) => money(p.amount), align: 'end', width: 260 },
      { id: 'date', header: 'Date', cell: (p) => p.date, width: 260 },
    ] satisfies DataGridColumn<Payment>[],
  },
};

export const Resizing: Story = {
  args: {
    columns: columns.map((c) => ({
      ...c,
      allowsResizing: true,
      minWidth: 80,
      width: c.id === 'category' ? undefined : c.width,
    })),
    selectionMode: 'none',
  },
};

const grouped: Payment[] = [
  {
    id: 'cafe',
    merchant: '4 merchants',
    sub: '6 transactions',
    category: 'Food & drink',
    status: 'Completed',
    amount: 21.8,
    date: 'Nov 8',
    time: '09:45',
    children: [
      {
        id: 'latte',
        merchant: 'Latte, croissant',
        sub: 'Coffee Lab',
        category: 'Food & drink',
        status: 'Completed',
        amount: 8.4,
        date: 'Nov 8',
        time: '09:46',
      },
      {
        id: 'brew',
        merchant: 'Cold brew',
        sub: 'Coffee Lab',
        category: 'Food & drink',
        status: 'Completed',
        amount: 4,
        date: 'Nov 8',
        time: '09:46',
      },
    ],
  },
  ...payments.slice(1, 3),
];

export const Expandable: Story = { args: { rows: grouped, defaultExpandedKeys: ['cafe'], selectionMode: 'none' } };

export const Editable: Story = {
  args: { selectionMode: 'none' },
  render: (args) => {
    const [rows, setRows] = useState(payments);
    const cols: DataGridColumn<Payment>[] = [
      columns[0],
      {
        id: 'category',
        header: 'Category',
        cell: (p) => p.category,
        width: 160,
        editable: {
          type: 'select',
          options: ['Food & drink', 'Transport', 'Entertainment', 'Shopping', 'Electronics'],
          value: (p) => p.category,
        },
      },
      columns[2],
      {
        id: 'amount',
        header: 'Amount',
        cell: (p) => money(p.amount),
        align: 'end',
        width: 120,
        editable: { type: 'text', value: (p) => String(p.amount) },
      },
      columns[4],
    ];
    return (
      <PaymentGrid
        {...args}
        columns={cols}
        rows={rows}
        onCellEdit={(id, col, v) =>
          setRows((rs) =>
            rs.map((r) => (r.id === id ? { ...r, [col]: col === 'amount' ? Number(v) || r.amount : v } : r)),
          )
        }
      />
    );
  },
};

/** Test-only: F2 and Enter edit the focused cell, Enter saves, Escape cancels, and the focus returns to the cell. */
export const EditableKeyboardInteraction: Story = {
  ...Editable,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const amount = canvas.getByText('$24.10');
    const cell = amount.closest('[role="gridcell"]');
    await userEvent.click(amount);
    await expect(cell).toHaveFocus();
    await userEvent.keyboard('{F2}');
    const input = canvas.getByRole('textbox');
    await expect(input).toHaveFocus();
    await userEvent.clear(input);
    await userEvent.type(input, '30{Enter}');
    await expect(cell).toHaveTextContent('$30.00');
    await expect(cell).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    await userEvent.type(canvas.getByRole('textbox'), '99{Escape}');
    await expect(cell).toHaveTextContent('$30.00');
    await expect(cell).toHaveFocus();
  },
};

export const BulkActions: Story = {
  args: {
    defaultSelectedKeys: ['coffee', 'spotify'],
    bulkActions: (
      <>
        <Button size="sm" variant="ghost">
          <DownloadSimple aria-hidden />
          Download
        </Button>
        <Button size="sm" variant="ghost">
          <ShareNetwork aria-hidden />
          Share
        </Button>
        <Button size="sm" variant="danger-soft">
          <Trash aria-hidden />
          Delete
        </Button>
      </>
    ),
  },
};

export const StickyHeader: Story = {
  args: { rows: [...payments, ...payments.map((p) => ({ ...p, id: `${p.id}2` }))], maxHeight: 260 },
};

export const Empty: Story = {
  args: {
    rows: [],
    emptyState: {
      title: 'No payments yet',
      description: 'Payments you make will appear here.',
      actions: <Button size="sm">Make a payment</Button>,
    },
  },
};

export const Loading: Story = {
  args: { isLoading: true, pagination: { page: 1, pageCount: 26, onPageChange: () => {}, label: 'Loading…' } },
};

const exportable: DataGridColumn<Payment>[] = columns.map((c) => ({
  ...c,
  exportValue:
    c.id === 'merchant'
      ? (p) => p.merchant
      : c.id === 'category'
        ? (p) => p.category
        : c.id === 'status'
          ? (p) => p.status
          : c.id === 'amount'
            ? (p) => p.amount
            : c.id === 'date'
              ? (p) => `${p.date} ${p.time}`
              : undefined,
}));

/** `totalCount`: with the whole page selected the bar offers “Select all 128”. `exportValue` on columns + `downloadCsv` export the selection as CSV, built in the browser. */
export const SelectAllAndExport: Story = {
  args: {
    columns: exportable,
    defaultSelectedKeys: payments.map((p) => p.id),
    totalCount: 128,
    pagination: { page: 1, pageCount: 26, onPageChange: () => {}, label: '1–5 of 128 payments' },
    bulkActions: (
      <Button size="sm" variant="ghost" onPress={() => downloadCsv('payments', exportable, payments)}>
        <DownloadSimple aria-hidden />
        Export CSV
      </Button>
    ),
  },
};

/** Test-only: “Select all N” switches the count to the total and goes away; clearing resets it. */
export const SelectAllMatching: Story = {
  ...SelectAllAndExport,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByText('5 selected')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Select all 128' }));
    await expect(canvas.getByText('128 selected')).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Select all 128' })).toBeNull();
  },
};

/** `onRowAction`: press a row, or press Enter on it, to open its details. */
export const RowAction: Story = {
  render: function Render(args) {
    const [opened, setOpened] = useState<Payment>();
    return (
      <div className="flex flex-col gap-12">
        <PaymentGrid
          {...args}
          onRowAction={(row) => {
            args.onRowAction?.(row);
            setOpened(row);
          }}
        />
        <p className="text-p2 text-secondary">{opened ? `Opened: ${opened.merchant}` : 'Press a row to open it.'}</p>
      </div>
    );
  },
};

const actionColumns: DataGridColumn<Payment>[] = [
  { id: 'merchant', header: 'Merchant', cell: (p) => p.merchant, isRowHeader: true },
  {
    id: 'receipt',
    header: 'Receipt',
    cell: (p) => (
      <a className="underline" href="#receipt">
        Receipt {p.id}
      </a>
    ),
  },
  {
    id: 'category',
    header: 'Category',
    cell: (p) => p.category,
    editable: { type: 'text', value: (p) => p.category },
  },
];

/** Test-only: a press and Enter open the row; the checkbox, a link and an editable cell do not. */
export const RowActionInteraction: Story = {
  args: { columns: actionColumns, onRowAction: fn(), onSelectionChange: fn(), disabledKeys: ['uber'] },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, args }) => {
    const row = (name: string) => within(canvas.getByRole('row', { name: new RegExp(name) }));
    await userEvent.click(canvas.getByText('Coffee Lab'));
    await expect(args.onRowAction).toHaveBeenCalledTimes(1);
    await expect(args.onRowAction).toHaveBeenLastCalledWith(payments[0]);
    await expect(args.onSelectionChange).not.toHaveBeenCalled();

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await expect(args.onRowAction).toHaveBeenCalledTimes(2);

    await userEvent.click(canvas.getByRole('link', { name: 'Receipt coffee' }));
    await userEvent.keyboard('{Enter}');
    await userEvent.click(canvas.getByText('Uber'));
    await userEvent.dblClick(canvas.getByText('Food & drink'));
    await expect(canvas.getByRole('textbox')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onRowAction).toHaveBeenCalledTimes(2);

    await userEvent.click(row('Coffee Lab').getByRole('checkbox'));
    await expect(args.onSelectionChange).toHaveBeenCalledTimes(1);
    // With a selection, a press on another row adds it.
    await userEvent.click(canvas.getByText('Spotify'));
    await expect(args.onSelectionChange).toHaveBeenCalledTimes(2);
    await expect(args.onRowAction).toHaveBeenCalledTimes(2);
  },
};

/** Test-only: rows of the narrow list open too. */
export const RowActionListInteraction: Story = {
  args: { listBelow: 2000, onRowAction: fn() },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, args }) => {
    // The grid renders as a table first and turns into the list once it has measured itself: click the list row.
    await waitFor(() => expect(canvas.queryByRole('columnheader')).toBeNull());
    await userEvent.click(await canvas.findByText('Spotify'));
    await waitFor(() => expect(args.onRowAction).toHaveBeenCalledTimes(1));
    await expect(args.onRowAction).toHaveBeenLastCalledWith(payments[2]);
  },
};

const longName = 'Municipal water supply and sewerage company of the northern districts';

/** `width` holds without resizing: the row header takes the room that is left, and long text ends with an ellipsis. */
export const ColumnWidths: Story = {
  args: {
    rows: [{ ...payments[0], merchant: longName, category: longName }, ...payments.slice(1, 3)],
    columns: [
      { id: 'merchant', header: 'Merchant', cell: (p) => p.merchant, isRowHeader: true, width: 200 },
      { id: 'category', header: 'Category', cell: (p) => p.category, width: 160 },
      { id: 'amount', header: 'Amount', cell: (p) => money(p.amount), align: 'end', width: 120 },
    ] satisfies DataGridColumn<Payment>[],
  },
};

/** Test-only: declared widths are exact in a wide container and never shrink in a narrow one. */
export const ColumnWidthsInteraction: Story = {
  ...ColumnWidths,
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <>
      <div className="w-[800px]">
        <PaymentGrid {...args} aria-label="Wide" />
      </div>
      <div className="w-320">
        <PaymentGrid {...args} aria-label="Narrow" />
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const widths = (name: string) =>
      within(canvas.getByRole('grid', { name }))
        .getAllByRole('columnheader')
        .map((el) => Math.round(el.getBoundingClientRect().width));
    await expect(widths('Wide')).toEqual([48, 792 - 48 - 160 - 120, 160, 120]);
    await expect(widths('Narrow')).toEqual([48, 200, 160, 120]);
    const text = within(canvas.getByRole('grid', { name: 'Narrow' })).getAllByText(longName)[0];
    await expect(text.scrollWidth).toBeGreaterThan(text.clientWidth);
    await expect(getComputedStyle(text).textOverflow).toBe('ellipsis');
  },
};

/** `listBelow={768}`: in a narrow container every row becomes a list item. */
export const NarrowList: Story = {
  args: { listBelow: 768, defaultSelectedKeys: ['uber'] },
  render: (args) => (
    <div className="w-375">
      <PaymentGrid {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const middle = (el: Element) => {
      const { top, height } = el.getBoundingClientRect();
      return top + height / 2;
    };
    // The grid starts as a table and becomes a list once its width is measured, which gives it new rows.
    await waitFor(() => {
      const row = within(canvas.getByRole('row', { name: /coffee/i }));
      // The checkbox stands next to the title, and every value ends at the same edge.
      const box = row.getByRole('checkbox').closest('label')!;
      expect(Math.abs(middle(box) - middle(row.getByText('CL')))).toBeLessThan(4);
      const ends = ['Food & drink', '$12.40'].map((text) =>
        Math.round(row.getByText(text).getBoundingClientRect().right),
      );
      expect(ends[0]).toBe(ends[1]);
    });
  },
};
