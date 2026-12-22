import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow, long } from '../../../.storybook/edge';
import { Timeline, TimelineItem } from './Timeline';

const meta = { title: 'Data Display/Timeline', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Timeline aria-label="Long">
        <TimelineItem title={long.text} time="Yesterday, 23:59" description={long.word + long.word} />
        <TimelineItem title="Last" description={long.text} isLast />
      </Timeline>
      <Timeline aria-label="One">
        <TimelineItem title="Only one" isLast />
      </Timeline>
    </Edge>
  ),
};
