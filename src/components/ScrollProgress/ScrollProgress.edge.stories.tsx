import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { ScrollProgress } from './ScrollProgress';

const meta = { title: 'Feedback/Scroll Progress', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <div className="flex gap-24">
        <ScrollProgress />
        <ScrollProgress ticks={1} />
        <ScrollProgress ticks={0} />
        <ScrollProgress ticks={400} />
      </div>
      <ScrollProgress className="h-40!" />
    </Edge>
  ),
};
