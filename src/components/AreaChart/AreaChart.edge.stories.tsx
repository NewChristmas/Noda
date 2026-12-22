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
    </Edge>
  ),
};
