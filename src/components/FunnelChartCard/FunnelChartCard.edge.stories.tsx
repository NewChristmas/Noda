import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { FunnelChartCard } from './FunnelChartCard';
import example from './FunnelChartCard.stories';

const meta = { title: 'Charts/Funnel Chart Card', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

/** The same data as in the main example, as wide as the content of a small phone. */
export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <FunnelChartCard {...example.args} />
    </Edge>
  ),
};
