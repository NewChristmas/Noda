import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { SankeyChartCard } from './SankeyChartCard';
import example from './SankeyChartCard.stories';

const meta = { title: 'Charts/Sankey Chart Card', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

/** The same data as in the main example, as wide as the content of a small phone. */
export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <SankeyChartCard {...example.args} />
    </Edge>
  ),
};
