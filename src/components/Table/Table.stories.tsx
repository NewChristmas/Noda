import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Selection as Keys, SortDescriptor } from 'react-aria-components';
import { Avatar } from '../Avatar/Avatar';
import { Badge, type BadgeColor } from '../Badge/Badge';
import { Pagination } from '../Pagination/Pagination';
import { Skeleton } from '../Skeleton/Skeleton';
import { Table, type TableProps } from './Table';
import { expect, userEvent, waitFor, within } from 'storybook/test';

interface Tx {
  id: string;
  merchant: string;
  sub: string;
  date: string;
  status: 'Completed' | 'Pending' | 'Declined' | 'Income';
  amount: number;
  amountText: string;
  color: 'default' | 'blue' | 'teal' | 'orange' | 'magenta' | 'purple';
}

export const transactions: Tx[] = [
  {
    id: 'coffee',
    merchant: 'Coffee Lab',
    sub: 'Cafe · •• 4821',
    date: '14 Mar 2026',
    status: 'Completed',
    amount: -450,
    amountText: '−$4.50',
    color: 'blue',
  },
  {
    id: 'yandex',
    merchant: 'City Taxi',
    sub: 'Taxi · •• 4821',
    date: '13 Mar 2026',
    status: 'Completed',
    amount: -612,
    amountText: '−$6.12',
    color: 'orange',
  },
  {
    id: 'salary',
    merchant: 'Salary',
    sub: 'Transfer from Northwind',
    date: '10 Mar 2026',
    status: 'Income',
    amount: 120000,
    amountText: '+$1,200.00',
    color: 'teal',
  },
  {
    id: 'ozon',
    merchant: 'Book Corner',
    sub: 'Online store · •• 7310',
    date: '9 Mar 2026',
    status: 'Pending',
    amount: -3290,
    amountText: '−$32.90',
    color: 'purple',
  },
  {
    id: 'netflix',
    merchant: 'Netflix',
    sub: 'Subscription · •• 4821',
    date: '8 Mar 2026',
    status: 'Declined',
    amount: -799,
    amountText: '−$7.99',
    color: 'magenta',
  },
];

export const statusColor: Record<Tx['status'], BadgeColor> = {
  Completed: 'success',
  Income: 'accent',
  Pending: 'warning',
  Declined: 'danger',
};

function Footer({ selected }: { selected?: string }) {
  return (
    <Table.Footer pagination={<Pagination size="sm" pageCount={10} defaultPage={1} aria-label="Table pagination" />}>
      {selected ? `${selected} · ` : ''}1–5 of 48
    </Table.Footer>
  );
}

function Merchant({ t }: { t: Tx }) {
  return (
    <div className="flex items-center gap-12 py-4">
      <Avatar name={t.merchant} color={t.color} size={32} />
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-p2 font-medium">{t.merchant}</span>
        <span className="truncate text-p3 text-secondary">{t.sub}</span>
      </div>
    </div>
  );
}

function Demo({
  rows = transactions,
  sortable,
  sort,
  onSort,
  ...props
}: TableProps & { rows?: Tx[]; sortable?: boolean; sort?: SortDescriptor; onSort?: (d: SortDescriptor) => void }) {
  return (
    <Table aria-label="Transactions" sortDescriptor={sort} onSortChange={onSort} {...props}>
      <Table.Header>
        <Table.Column id="merchant" isRowHeader allowsSorting={sortable}>
          Merchant
        </Table.Column>
        <Table.Column id="date" allowsSorting={sortable}>
          Date
        </Table.Column>
        <Table.Column id="status">Status</Table.Column>
        <Table.Column id="amount" align="end" allowsSorting={sortable}>
          Amount
        </Table.Column>
      </Table.Header>
      <Table.Body items={rows}>
        {(t) => (
          <Table.Row id={t.id}>
            <Table.Cell>
              <Merchant t={t} />
            </Table.Cell>
            <Table.Cell>{t.date}</Table.Cell>
            <Table.Cell>
              <Badge color={statusColor[t.status]} size="sm">
                {t.status}
              </Badge>
            </Table.Cell>
            <Table.Cell align="end" className="tabular-nums">
              {t.amountText}
            </Table.Cell>
          </Table.Row>
        )}
      </Table.Body>
    </Table>
  );
}

/** Playground: sorting works and the footer counts the rows you tick. */
function Live(args: TableProps) {
  const [sort, setSort] = useState<SortDescriptor>({ column: 'date', direction: 'descending' });
  const [keys, setKeys] = useState<Keys>(new Set((args.defaultSelectedKeys as Iterable<string> | undefined) ?? []));
  const rows = [...transactions].sort((a, b) => {
    const k = sort.column as 'merchant' | 'date' | 'amount';
    const av = k === 'amount' ? a.amount : k === 'date' ? Date.parse(a.date) : a.merchant;
    const bv = k === 'amount' ? b.amount : k === 'date' ? Date.parse(b.date) : b.merchant;
    const d = av < bv ? -1 : av > bv ? 1 : 0;
    return sort.direction === 'descending' ? -d : d;
  });
  const count = keys === 'all' ? rows.length : keys.size;
  return (
    <Demo
      {...args}
      rows={rows}
      sortable
      sort={sort}
      onSort={setSort}
      selectedKeys={keys}
      onSelectionChange={setKeys}
      footer={<Footer selected={args.selectionMode !== 'none' && count > 0 ? `${count} selected` : undefined} />}
    />
  );
}

const meta = {
  title: 'Data Display/Table',
  component: Table,
  args: {
    variant: 'plain',
    size: 'md',
    header: 'default',
    selectionMode: 'multiple',
    defaultSelectedKeys: ['salary'],
    'aria-label': 'Transactions',
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['plain', 'striped', 'grouped'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    header: { control: 'inline-radio', options: ['default', 'compact'] },
    selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] },
    footer: { control: false },
  },
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div className="w-[760px] max-w-full">
        <Story />
      </div>
    ),
  ],
  render: (args) => <Live {...args} />,
} satisfies Meta<typeof Table>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Compact, fully visible version for the docs Hero. */
export const Preview: Story = {
  args: { selectionMode: 'none', size: 'sm' },
  render: (args) => (
    <Table {...args}>
      <Table.Header>
        <Table.Column id="merchant" isRowHeader>
          Merchant
        </Table.Column>
        <Table.Column id="status">Status</Table.Column>
        <Table.Column id="amount" align="end">
          Amount
        </Table.Column>
      </Table.Header>
      <Table.Body items={transactions.slice(0, 3)}>
        {(t) => (
          <Table.Row id={t.id}>
            <Table.Cell>{t.merchant}</Table.Cell>
            <Table.Cell>
              <Badge color={statusColor[t.status]} size="sm">
                {t.status}
              </Badge>
            </Table.Cell>
            <Table.Cell align="end" className="tabular-nums">
              {t.amountText}
            </Table.Cell>
          </Table.Row>
        )}
      </Table.Body>
    </Table>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-24">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Demo key={size} size={size} rows={transactions.slice(0, 2)} aria-label={`Size ${size}`} />
      ))}
    </div>
  ),
};

export const Striped: Story = { args: { variant: 'striped', selectionMode: 'none' } };
export const CompactHeader: Story = { args: { header: 'compact', selectionMode: 'none' } };

export const Grouped: Story = {
  render: (args) => (
    <Table {...args} variant="grouped" selectionMode="multiple" disabledKeys={['g1', 'g2']} footer={<Footer />}>
      <Table.Header>
        <Table.Column id="merchant" isRowHeader>
          Merchant
        </Table.Column>
        <Table.Column id="date">Date</Table.Column>
        <Table.Column id="amount" align="end">
          Amount
        </Table.Column>
      </Table.Header>
      <Table.Body>
        <Table.GroupRow id="g1" colSpan={3}>
          14 March 2026
        </Table.GroupRow>
        {transactions.slice(0, 2).map((t) => (
          <Table.Row key={t.id} id={t.id}>
            <Table.Cell>
              <Merchant t={t} />
            </Table.Cell>
            <Table.Cell>{t.date}</Table.Cell>
            <Table.Cell align="end">{t.amountText}</Table.Cell>
          </Table.Row>
        ))}
        <Table.GroupRow id="g2" colSpan={3}>
          10 March 2026
        </Table.GroupRow>
        {transactions.slice(2).map((t) => (
          <Table.Row key={t.id} id={t.id}>
            <Table.Cell>
              <Merchant t={t} />
            </Table.Cell>
            <Table.Cell>{t.date}</Table.Cell>
            <Table.Cell align="end">{t.amountText}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
};

export const Sorting: Story = {
  args: { selectionMode: 'none' },
  render: (args) => {
    const [sort, setSort] = useState<SortDescriptor>({ column: 'amount', direction: 'ascending' });
    const rows = [...transactions].sort(
      (a, b) =>
        (sort.column === 'merchant'
          ? a.merchant.localeCompare(b.merchant)
          : sort.column === 'date'
            ? 0
            : a.amount - b.amount) * (sort.direction === 'descending' ? -1 : 1),
    );
    return <Demo {...args} sortable sort={sort} onSort={setSort} rows={rows} />;
  },
};

export const RowSelection: Story = {
  render: (args) => {
    const [keys, setKeys] = useState<Keys>(new Set(['coffee', 'salary']));
    const n = keys === 'all' ? transactions.length : keys.size;
    return (
      <Demo
        {...args}
        selectionMode="multiple"
        selectedKeys={keys}
        onSelectionChange={setKeys}
        footer={<Footer selected={`${n} selected`} />}
      />
    );
  },
};

/** The box sits in the middle of the row, not on the text baseline. */
export const SelectionAlignmentInteraction: Story = {
  ...RowSelection,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    for (const row of canvas.getAllByRole('row').slice(0, 3)) {
      const middle = (el: Element) => {
        const { top, bottom } = el.getBoundingClientRect();
        return (top + bottom) / 2;
      };
      const box = within(row).getByRole('checkbox').closest('label')!;
      await expect(Math.abs(middle(box) - middle(row))).toBeLessThanOrEqual(1);
    }
  },
};

export const StickyHeader: Story = {
  args: { selectionMode: 'none' },
  render: (args) => (
    <Demo {...args} rows={[...transactions, ...transactions.map((t) => ({ ...t, id: `${t.id}2` }))]} maxHeight={220} />
  ),
};

/** Firefox can't start its native scrollbar under the header, so there the table draws the bar itself. */
export const StickyHeaderBarInteraction: Story = {
  ...StickyHeader,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const scroller = within(canvasElement).getByRole('grid').parentElement as HTMLElement;
    const header = within(canvasElement).getAllByRole('columnheader')[0];
    const bar = scroller.parentElement?.querySelector(':scope > [aria-hidden]');
    if (CSS.supports('selector(::-webkit-scrollbar)')) return expect(bar).toBeNull();
    const top = () => bar?.firstElementChild?.getBoundingClientRect().top ?? 0;
    const start = top();
    await expect(start).toBeGreaterThanOrEqual(header.getBoundingClientRect().bottom);
    scroller.scrollTop = 100;
    await waitFor(() => expect(top()).toBeGreaterThan(start));
  },
};

export const Empty: Story = {
  render: (args) => (
    <Table {...args} selectionMode="none">
      <Table.Header>
        <Table.Column isRowHeader>Merchant</Table.Column>
        <Table.Column>Date</Table.Column>
      </Table.Header>
      <Table.Body
        renderEmptyState={() => (
          <div className="rounded-(--shape-table-body) bg-primary p-24 text-center text-p2 text-secondary">
            No payments yet
          </div>
        )}
      >
        {[]}
      </Table.Body>
    </Table>
  ),
};

export const Loading: Story = {
  render: (args) => (
    <Table {...args} selectionMode="none" aria-busy="true">
      <Table.Header>
        <Table.Column isRowHeader>Merchant</Table.Column>
        <Table.Column>Date</Table.Column>
        <Table.Column align="end">Amount</Table.Column>
      </Table.Header>
      <Table.Body>
        {[0, 1, 2, 3].map((i) => (
          <Table.Row key={i} id={String(i)}>
            <Table.Cell>
              <span className="sr-only">Loading</span>
              <Skeleton width={140} aria-hidden />
            </Table.Cell>
            <Table.Cell>
              <Skeleton width={90} aria-hidden />
            </Table.Cell>
            <Table.Cell align="end">
              <Skeleton width={60} aria-hidden />
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
};

export const TableInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const amount = c.getByRole('columnheader', { name: /Amount/ });
    await userEvent.click(amount);
    await expect(amount).toHaveAttribute('aria-sort', 'ascending');
    await userEvent.click(amount);
    await expect(amount).toHaveAttribute('aria-sort', 'descending');
    // Ticking rows updates the footer count; the header checkbox selects all.
    await expect(c.getByText(/1 selected/)).toBeInTheDocument();
    const boxes = c.getAllByRole('checkbox');
    await userEvent.click(boxes[2]);
    await expect(c.getByText(/2 selected/)).toBeInTheDocument();
    await userEvent.click(boxes[0]);
    await expect(c.getByText(new RegExp(`${boxes.length - 1} selected`))).toBeInTheDocument();
  },
};
