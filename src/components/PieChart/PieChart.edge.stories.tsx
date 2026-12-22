import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { PieChart } from './PieChart';

const meta = { title: 'Charts/Pie Chart', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <PieChart label="One slice" data={[{ name: 'Everything', value: 1 }]} legend />
      <PieChart
        label="Tiny slices"
        innerRadius={50}
        data={[
          { name: long.label, value: 1000 },
          { name: 'Tiny', value: 1 },
          { name: 'Zero', value: 0 },
        ]}
        legend
      />
    </Edge>
  ),
};
