import type { Meta, StoryObj } from '@storybook/react-vite';
import { PullToRefresh, PullToRefreshIndicator } from './PullToRefresh';

const meta = {
  title: 'Feedback/Pull to Refresh',
  component: PullToRefresh,
  args: { onRefresh: () => new Promise((r) => setTimeout(r, 1500)) },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PullToRefresh>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Touch only: open on a phone or with touch emulation, then pull the list down. */
export const Playground: Story = {
  render: (args) => (
    <PullToRefresh {...args} className="h-560 w-375 border border-secondary bg-secondary" aria-label="Inbox">
      <div className="flex flex-col gap-8 p-16">
        {Array.from({ length: 14 }, (_, i) => <div key={i} className="h-56 rounded-16 bg-primary" />)}
      </div>
    </PullToRefresh>
  ),
};

/** Figma states: pulling (ring follows the pull), ready (arrow flips), refreshing. */
export const States: Story = {
  render: () => (
    <div className="flex items-center gap-24 p-24">
      <PullToRefreshIndicator state="pulling" progress={0.6} />
      <PullToRefreshIndicator state="ready" />
      <PullToRefreshIndicator state="refreshing" />
    </div>
  ),
};
