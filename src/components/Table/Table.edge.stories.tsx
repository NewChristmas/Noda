import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Pagination } from '../Pagination/Pagination';
import { Table } from './Table';

const meta = { title: 'Data Display/Table', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const words = long.word + long.word;

const columns = (
  <Table.Header>
    <Table.Column id="name" isRowHeader allowsSorting>
      {long.label}
    </Table.Column>
    <Table.Column id="amount" align="end" allowsSorting>
      Amount
    </Table.Column>
  </Table.Header>
);

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Table
        aria-label="Long texts"
        selectionMode="multiple"
        sortDescriptor={{ column: 'amount', direction: 'descending' }}
        footer={
          <Table.Footer pagination={<Pagination size="sm" pageCount={12_500} page={6_200} onPageChange={() => {}} />}>
            1,250,000 selected, 1,250,001 to 1,250,005 of 99,999,999
          </Table.Footer>
        }
      >
        {columns}
        <Table.Body>
          <Table.Row id="1">
            <Table.Cell>{words}</Table.Cell>
            <Table.Cell align="end">−$999,999,999,999.99</Table.Cell>
          </Table.Row>
          <Table.Row id="2">
            <Table.Cell>{long.text}</Table.Cell>
            <Table.Cell align="end">$0.00</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
      <Table aria-label="Groups" variant="grouped" footer={<Table.Footer>{words}</Table.Footer>}>
        {columns}
        <Table.Body>
          <Table.GroupRow id="group" colSpan={2}>
            {long.text}
          </Table.GroupRow>
          <Table.Row id="1">
            <Table.Cell>Rent</Table.Cell>
            <Table.Cell align="end">$1</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
      <Table aria-label="Empty" size="sm" header="compact">
        {columns}
        <Table.Body>{[]}</Table.Body>
      </Table>
    </Edge>
  ),
};
