import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { PullToRefresh, PullToRefreshIndicator } from './PullToRefresh';

const meta = { title: 'Feedback/Pull to Refresh', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <PullToRefresh onRefresh={() => {}} aria-label="Activity" className="h-120 bg-secondary text-p2">
        {long.word + long.word} {long.text} {long.text}
      </PullToRefresh>
      <PullToRefresh onRefresh={() => {}} aria-label="Empty list" className="h-64 bg-secondary" />
      <div className="flex gap-16">
        <PullToRefreshIndicator state="pulling" progress={-1} />
        <PullToRefreshIndicator state="pulling" progress={5} />
        <PullToRefreshIndicator state="ready" />
      </div>
    </Edge>
  ),
};
