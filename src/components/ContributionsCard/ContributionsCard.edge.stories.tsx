import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { ContributionsCard } from './ContributionsCard';
import example from './ContributionsCard.stories';

const meta = { title: 'Charts/Contributions Card', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

/** The same data as in the main example, as wide as the content of a small phone. */
export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ContributionsCard {...example.args} />
    </Edge>
  ),
};
