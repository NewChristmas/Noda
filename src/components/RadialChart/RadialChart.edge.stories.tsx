import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow, long } from '../../../.storybook/edge';
import { RadialChart } from './RadialChart';

const meta = { title: 'Charts/Radial Chart', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <RadialChart label="Empty" data={[{ name: 'Empty', value: 0 }]} legend />
      <RadialChart label="Full" data={[{ name: long.label, value: 100 }]} legend />
      <RadialChart label="Full gauge" gauge data={[{ name: 'Full', value: 100 }]} />
    </Edge>
  ),
};
