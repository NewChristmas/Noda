import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { opened } from '../../../.storybook/opened';
import { DownloadSimple } from 'lucevias';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { DataGrid, type DataGridColumn } from '../DataGrid/DataGrid';
import { SearchField } from '../SearchField/SearchField';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl';
import { FilterBar, type FilterBarFilter, type FilterBarValue } from './FilterBar';

const filters: FilterBarFilter[] = [
  {
    id: 'status',
    label: 'Status',
    options: [
      { id: 'completed', label: 'Completed' },
      { id: 'pending', label: 'Pending' },
      { id: 'failed', label: 'Failed' },
    ],
  },
  {
    id: 'category',
    label: 'Category',
    options: [
      { id: 'groceries', label: 'Groceries' },
      { id: 'cafe', label: 'Cafés' },
      { id: 'transport', label: 'Transport' },
      { id: 'home', label: 'Home' },
    ],
  },
  {
    id: 'account',
    label: 'Account',
    selectionMode: 'single',
    options: [
      { id: 'main', label: 'Main account' },
      { id: 'savings', label: 'Savings' },
    ],
  },
];

const meta = {
  title: 'Data Display/Filter Bar',
  component: FilterBar,
  args: {
    filters,
    defaultValue: { status: ['pending'], category: ['cafe', 'transport'] },
    search: <SearchField aria-label="Search payments" placeholder="Search" />,
  },
  argTypes: {
    filters: { control: false },
    value: { control: false },
    defaultValue: { control: false },
    search: { control: false },
    actions: { control: false },
    children: { control: false },
    isCompact: { control: 'boolean' },
    resultCount: { control: 'number' },
  },
  parameters: { docs: { story: { iframeHeight: 420 } } },
  decorators: [
    (Story) => (
      <div className="w-[760px] max-w-[calc(100vw-32px)]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FilterBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Empty: Story = { args: { defaultValue: {} } };

export const WithControls: Story = {
  args: {
    defaultValue: {},
    filters: filters.slice(0, 2),
    children: (
      <SegmentedControl aria-label="Direction" defaultSelectedKey="all">
        <SegmentedControl.Item value="all">All</SegmentedControl.Item>
        <SegmentedControl.Item value="out">Sent</SegmentedControl.Item>
        <SegmentedControl.Item value="in">Received</SegmentedControl.Item>
      </SegmentedControl>
    ),
    actions: (
      <Button variant="secondary">
        <DownloadSimple aria-hidden />
        Export
      </Button>
    ),
  },
};

export const Compact: Story = {
  args: { isCompact: true, resultCount: 12 },
  decorators: [
    (Story) => (
      <div className="w-[358px] max-w-[calc(100vw-32px)]">
        <Story />
      </div>
    ),
  ],
};

interface Payment {
  id: string;
  title: string;
  status: string;
  category: string;
  account: string;
  amount: string;
}

const payments: Payment[] = [
  { id: '1', title: 'Coffee Lab', status: 'completed', category: 'cafe', account: 'main', amount: '$12.40' },
  { id: '2', title: 'City Taxi', status: 'pending', category: 'transport', account: 'main', amount: '$24.10' },
  { id: '3', title: 'Green Market', status: 'completed', category: 'groceries', account: 'main', amount: '$64.15' },
  { id: '4', title: 'Rent', status: 'completed', category: 'home', account: 'savings', amount: '$1,250.00' },
  { id: '5', title: 'Bakery', status: 'failed', category: 'cafe', account: 'main', amount: '$8.90' },
];

const labelOf = (filterId: string, optionId: string) =>
  filters.find((f) => f.id === filterId)?.options.find((o) => o.id === optionId)?.label;

const columns: DataGridColumn<Payment>[] = [
  { id: 'title', header: 'Payment', isRowHeader: true, cell: (p) => p.title },
  { id: 'status', header: 'Status', cell: (p) => labelOf('status', p.status) },
  { id: 'category', header: 'Category', cell: (p) => labelOf('category', p.category) },
  { id: 'amount', header: 'Amount', align: 'end', cell: (p) => p.amount },
];

export const WithDataGrid: Story = {
  render: function Render() {
    const [query, setQuery] = useState('');
    const [value, setValue] = useState<FilterBarValue>({ category: ['cafe'] });
    const has = (filterId: string, optionId: string) => !value[filterId] || value[filterId].includes(optionId);
    const found = payments.filter(
      (p) =>
        p.title.toLowerCase().includes(query.trim().toLowerCase()) &&
        has('status', p.status) &&
        has('category', p.category) &&
        has('account', p.account),
    );
    return (
      <DataGrid
        aria-label="Payments"
        columns={columns}
        rows={found}
        toolbar={
          <FilterBar
            filters={filters}
            value={value}
            onChange={setValue}
            resultCount={found.length}
            search={<SearchField aria-label="Search payments" placeholder="Search" value={query} onChange={setQuery} />}
          />
        }
        emptyState={{ title: 'Nothing found', description: 'Change the search or clear the filters.' }}
      />
    );
  },
};

export const MenusInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { defaultValue: {}, isCompact: false, onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    // Several options: the list stays open.
    const status = canvas.getByRole('button', { name: 'Status' });
    const caret = status.querySelector('svg')!;
    await userEvent.click(status);
    // The caret turns over while the list is open.
    await waitFor(() => expect(getComputedStyle(caret).rotate).toBe('180deg'));
    await userEvent.click(await screen.findByRole('option', { name: 'Failed' }));
    await userEvent.click(screen.getByRole('option', { name: 'Pending' }));
    await waitFor(() => expect(args.onChange).toHaveBeenLastCalledWith({ status: ['pending', 'failed'] }));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    // Focus comes back after the list's exit animation; under load that can take a few frames.
    await waitFor(() => expect(canvas.getByRole('button', { name: /Status/ })).toHaveFocus());
    await waitFor(() => expect(getComputedStyle(caret).rotate).toBe('none'));

    // One option: the list closes.
    await userEvent.click(canvas.getByRole('button', { name: 'Account' }));
    await userEvent.click(await screen.findByRole('option', { name: 'Savings' }));
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    await waitFor(() =>
      expect(args.onChange).toHaveBeenLastCalledWith({ status: ['pending', 'failed'], account: ['savings'] }),
    );

    // Remove one, then all of them. The focus must not get lost with the row.
    const tags = within(canvas.getByRole('grid', { name: 'Active filters' }));
    await userEvent.click(within(tags.getByRole('row', { name: 'Failed' })).getByRole('button'));
    await waitFor(() => expect(args.onChange).toHaveBeenLastCalledWith({ status: ['pending'], account: ['savings'] }));
    await userEvent.click(canvas.getByRole('button', { name: 'Clear all' }));
    await waitFor(() => expect(args.onChange).toHaveBeenLastCalledWith({}));
    await waitFor(() => expect(canvas.queryByRole('grid')).toBeNull());
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Status' })).toHaveFocus());
  },
};

export const SheetInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { defaultValue: { status: ['pending'] }, isCompact: true, resultCount: 1, onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Filters, 1 selected' }));
    const sheet = within(await screen.findByRole('dialog', { name: 'Filters' }));
    await userEvent.click(sheet.getByRole('row', { name: 'Home' }));
    await expect(args.onChange).toHaveBeenLastCalledWith({ status: ['pending'], category: ['home'] });
    await userEvent.click(sheet.getByRole('button', { name: 'Clear all' }));
    await expect(args.onChange).toHaveBeenLastCalledWith({});
    await userEvent.click(sheet.getByRole('button', { name: 'Show 1 result' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};

/** Test-only: ends with the list of a filter open, for the axe check. */
export const ListOpenInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { isCompact: false },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /^Status/ }));
    const list = await opened('listbox');
    await expect(within(list).getByRole('option', { name: 'Pending' })).toHaveAttribute('aria-selected', 'true');
  },
};

/** Test-only: ends with the sheet of a phone open, for the axe check. */
export const SheetOpenInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { isCompact: true, resultCount: 12 },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /^Filters/ }));
    await expect(await opened('dialog', 'Filters')).toBeVisible();
  },
};
