import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { AreaChart } from './AreaChart';

const meta = { title: 'Charts/Area Chart', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <AreaChart
        data={[
          { x: 'Jan', a: 0 },
          { x: 'Feb', a: 0 },
        ]}
        series={[{ key: 'a', name: 'All zero' }]}
        label="All zero"
        height={160}
        legend
      />
      <AreaChart
        data={[{ x: 'Jan', a: 42 }]}
        series={[{ key: 'a', name: 'One point' }]}
        label="One point"
        height={160}
        legend
      />
      <AreaChart
        data={[
          { x: 'January', a: 987654321 },
          { x: 'February', a: -123456789 },
          { x: 'March', a: 5 },
        ]}
        series={[{ key: 'a', name: long.label }]}
        label="Large and negative"
        height={160}
        legend
      />
      <AreaChart
        data={[
          { x: 'January', a: 1987654321 },
          { x: 'February', a: 0 },
          { x: 'March', a: 2087654321 },
        ]}
        series={[{ key: 'a', name: 'Marks at the edges' }]}
        label="Marks at the edges"
        minMax
        referenceLine={{ value: 2500000000, label: long.label }}
        height={160}
      />
      <AreaChart
        data={[
          { x: 'Jan', a: 0 },
          { x: 'Feb', a: 0 },
        ]}
        series={[{ key: 'a', name: 'Marks on a flat line' }]}
        label="Marks on a flat line"
        minMax
        referenceLine={{ value: 0, label: 'Goal' }}
        height={160}
      />
      <AreaChart
        data={[]}
        series={[{ key: 'a', name: 'Marks without data' }]}
        label="Marks without data"
        minMax
        referenceLine={{ value: 10, label: 'Goal' }}
        height={160}
      />
      <AreaChart
        data={['1', '2', '3', '4', '5', '6'].map((x, i) => ({ x, a: [3, 9, 4, 6, 2, 9][i] }))}
        series={[{ key: 'a', name: 'Crowded marks' }]}
        label="Crowded marks"
        minMax
        referenceLine={{ value: 9, label: 'Goal' }}
        events={[
          { at: '1', label: 'First point' },
          { at: '2', label: long.label, tone: 'warning' },
          { at: '4', label: 'Price change' },
          { at: '5', label: 'New version', tone: 'success' },
          { at: '6', label: 'Last point' },
          { at: '9', label: 'Not in the data' },
        ]}
        ranges={[{ from: '4', label: 'Outage', tone: 'danger' }]}
      />
      <AreaChart
        data={[{ x: 'Jan', a: 42 }]}
        series={[{ key: 'a', name: 'Marks on one point' }]}
        label="Marks on one point"
        events={[{ at: 'Jan', label: 'New version' }]}
        ranges={[{ from: 'Jan', to: 'Jan', label: 'Sale' }]}
        height={160}
      />
    </Edge>
  ),
};
