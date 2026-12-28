import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DownloadSimple, Trash, X } from 'lucevias';
import { Badge, type BadgeColor } from '../components/Badge/Badge';
import { Button } from '../components/Button/Button';
import { DataGrid, type DataGridColumn, type DataGridRow } from '../components/DataGrid/DataGrid';
import { downloadCsv } from '../components/DataGrid/csv';
import { toast, ToastRegion } from '../components/Toast/Toast';
import { IconButton } from '../components/IconButton/IconButton';
import { SearchField } from '../components/SearchField/SearchField';

interface Payment extends DataGridRow {
  merchant: string;
  status: 'Completed' | 'Pending' | 'Failed';
  amount: string;
  date: string;
}
const rows: Payment[] = [
  { id: '1', merchant: 'Coffee Lab', status: 'Completed', amount: '$12.40', date: 'Nov 8' },
  { id: '2', merchant: 'Uber', status: 'Pending', amount: '$24.10', date: 'Nov 8' },
  { id: '3', merchant: 'Northwind Trading Company Ltd.', status: 'Completed', amount: '$4,250.00', date: 'Nov 7' },
  { id: '4', merchant: 'Apple Store', status: 'Failed', amount: '$1,299.00', date: 'Nov 5' },
];
const color: Record<Payment['status'], BadgeColor> = { Completed: 'success', Pending: 'warning', Failed: 'danger' };
const columns: DataGridColumn<Payment>[] = [
  {
    id: 'merchant',
    header: 'Merchant',
    cell: (p) => p.merchant,
    isRowHeader: true,
    allowsSorting: true,
    exportValue: (p) => p.merchant,
  },
  {
    id: 'status',
    header: 'Status',
    cell: (p) => (
      <Badge size="sm" color={color[p.status]}>
        {p.status}
      </Badge>
    ),
    width: 140,
    exportValue: (p) => p.status,
  },
  {
    id: 'amount',
    header: 'Amount',
    cell: (p) => p.amount,
    align: 'end',
    allowsSorting: true,
    width: 140,
    exportValue: (p) => p.amount,
  },
  { id: 'date', header: 'Date', cell: (p) => p.date, width: 120, exportValue: (p) => p.date },
];

const meta = {
  title: 'Patterns/7 Desktop',
  parameters: {
    layout: 'padded',
    docs: { description: { component: 'Screens wider than 1024. Below that, the mobile column applies.' } },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function RegistryDemo() {
  const [list, setList] = useState(rows);
  const [key, setKey] = useState(0);
  const remove = () => {
    const before = list;
    const left = list.filter((r) => r.status !== 'Failed');
    setList(left);
    setKey((k) => k + 1);
    const n = before.length - left.length;
    toast(`${n} ${n === 1 ? 'payment' : 'payments'} deleted`, {
      variant: 'inverse',
      action: {
        label: 'Undo',
        onPress: () => {
          setList(before);
          setKey((k) => k + 1);
        },
      },
    });
  };
  return (
    <>
      <DataGrid<Payment>
        key={key}
        aria-label="Payments"
        columns={columns}
        rows={list}
        selectionMode="multiple"
        defaultSelectedKeys={list.map((r) => r.id)}
        totalCount={128}
        toolbar={<SearchField aria-label="Search payments" placeholder="Search" className="w-280" />}
        bulkActions={
          <>
            <Button size="sm" variant="ghost" onPress={() => downloadCsv('payments', columns, list)}>
              <DownloadSimple aria-hidden />
              Export
            </Button>
            <Button size="sm" variant="danger-soft" onPress={remove}>
              <Trash aria-hidden />
              Delete failed
            </Button>
          </>
        }
      />
      <ToastRegion stacked={false} />
    </>
  );
}

export const Registry: Story = {
  name: '7.1 · Registry table',
  parameters: {
    docs: {
      description: {
        story:
          'The registry takes the full width next to the sidebar, not a 680 column of list rows. Search and filters sit above the table. Actions on rows go only through selection: a checkbox in the row and a bar at the bottom — for one row too. No “⋯” per row and no hover-only actions. When the whole page is selected the bar offers “Select all 128”. Export builds a CSV in the browser. Delete acts at once and offers “Undo” (4.3).',
      },
    },
  },
  render: () => <RegistryDemo />,
};

function RecordPanel() {
  const [open, setOpen] = useState<Payment | null>(rows[1]);
  const cols: DataGridColumn<Payment>[] = [
    {
      ...columns[0],
      cell: (p) => (
        <button
          type="button"
          className="hit-area text-start text-p2 font-medium text-primary underline-offset-2 hover:underline focus-visible:focus-ring rounded-4"
          onClick={() => setOpen(p)}
        >
          {p.merchant}
        </button>
      ),
    },
    ...columns.slice(1),
  ];
  return (
    <div className="flex items-start gap-16">
      <div className="min-w-0 flex-1">
        <DataGrid<Payment> aria-label="Payments" columns={cols} rows={rows} />
      </div>
      {open && (
        <aside
          aria-label={open.merchant}
          className="flex w-320 shrink-0 flex-col gap-16 rounded-(--shape-card-container) border border-secondary bg-primary p-16"
        >
          <div className="flex items-start justify-between gap-8">
            <h2 className="font-heading text-h5">{open.merchant}</h2>
            <IconButton variant="ghost" size="sm" icon={<X />} aria-label="Close" onPress={() => setOpen(null)} />
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-16 gap-y-8 text-p2">
            <dt className="text-secondary">Status</dt>
            <dd>
              <Badge size="sm" color={color[open.status]}>
                {open.status}
              </Badge>
            </dd>
            <dt className="text-secondary">Amount</dt>
            <dd>{open.amount}</dd>
            <dt className="text-secondary">Date</dt>
            <dd>{open.date}</dd>
          </dl>
        </aside>
      )}
    </div>
  );
}

export const RecordInPanel: Story = {
  name: '7.2 · Open a record in a side panel',
  parameters: {
    docs: {
      description: {
        story:
          'A record opens by pressing its name, in a panel on the right. The panel does not cover the table: the person keeps the list in view and can open the next record. Not a rule of iron — a record with a lot to do gets its own page.',
      },
    },
  },
  render: () => <RecordPanel />,
};
