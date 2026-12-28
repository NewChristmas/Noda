import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { MostActiveDaysCard } from './MostActiveDaysCard';
import example from './MostActiveDaysCard.stories';

const meta = { title: 'Charts/Most Active Days Card', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

/** The same data as in the main example, as wide as the content of a small phone. */
export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <MostActiveDaysCard {...example.args} />
    </Edge>
  ),
};
