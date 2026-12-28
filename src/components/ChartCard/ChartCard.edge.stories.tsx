import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { ChartCard } from './ChartCard';
import example from './ChartCard.stories';

const meta = { title: 'Charts/Chart Card', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

/** The same data as in the main example, as wide as the content of a small phone. */
export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ChartCard {...example.args} />
      <ChartCard
        title={long.label}
        headline="CN¥987,654,321.99"
        unit="total sessions"
        delta="1,234.5%"
        ranges={[long.label]}
      />
    </Edge>
  ),
};
