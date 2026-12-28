import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { ComposedChart } from './ComposedChart';
import example from './ComposedChart.stories';

const meta = { title: 'Charts/Composed Chart', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

/** The same data as in the main example, as wide as the content of a small phone. */
export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ComposedChart {...example.args} />
    </Edge>
  ),
};
