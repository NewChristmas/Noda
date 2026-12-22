import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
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

/** `listBelow={768}`: in a narrow container every row becomes a list item. */
export const NarrowList: Story = {
  args: { listBelow: 768, defaultSelectedKeys: ['uber'] },
  render: (args) => (
    <div className="w-375">
      <PaymentGrid {...args} />
    </div>
  ),
};
