import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { Edge, fits, long } from '../../../.storybook/edge';
import { DataGrid, type DataGridColumn } from './DataGrid';

const meta = { title: 'Data Display/Data Grid', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

interface Row {
  id: string;
  name: string;
  amount: string;
}
const rows: Row[] = [
  { id: 'long', name: long.label, amount: '$1,299,000,000.00' },
  { id: 'word', name: long.word, amount: '$0' },
];
const name: DataGridColumn<Row> = { id: 'name', header: 'Name', cell: (r) => r.name, isRowHeader: true, width: 120 };
const amount: DataGridColumn<Row> = {
  id: 'amount',
  header: long.label,
  cell: (r) => r.amount,
  align: 'end',
  width: 120,
  allowsSorting: true,
};
const note: DataGridColumn<Row> = { id: 'note', header: long.word, cell: (r) => r.name, width: 120 };
const movable = [amount, note].map((c) => ({ ...c, allowsReordering: true }));

/** Long headers with a menu and a resize handle, a pinned column, no rows, a single column. */
export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <DataGrid aria-label="Long text" columns={[{ ...name, pinned: 'start' }, ...movable]} rows={rows} />
      <DataGrid
        aria-label="Resizable"
        columns={[name, ...movable].map((c) => ({ ...c, allowsResizing: true, minWidth: 80 }))}
        rows={rows}
      />
      <DataGrid aria-label="Empty" columns={[name, ...movable]} rows={[]} selectionMode="multiple" />
      <DataGrid aria-label="One column" columns={[{ ...name, allowsReordering: true }]} rows={rows} />
    </Edge>
  ),
};

/** Test-only: a saved order with a column that is gone and without a new one, and a column that has nowhere to go. */
export const SavedOrderInteraction: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <DataGrid
        aria-label="Saved"
        columns={[name, ...movable]}
        defaultColumnOrder={['gone', 'note', 'name']}
        rows={rows}
      />
      <DataGrid aria-label="One column" columns={[{ ...name, allowsReordering: true }]} rows={rows} />
    </Edge>
  ),
  play: async ({ canvas }) => {
    const grid = (label: string) => within(canvas.getByRole('grid', { name: label }));
    await waitFor(() =>
      expect(
        grid('Saved')
          .getAllByRole('columnheader')
          .map((el) => el.dataset.column),
      ).toEqual(['note', 'name', 'amount']),
    );
    await expect(grid('One column').queryByRole('button')).toBeNull();
  },
};
