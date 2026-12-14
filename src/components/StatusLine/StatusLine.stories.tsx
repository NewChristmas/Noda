import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { StatusLine } from './StatusLine';
import { Link } from '../Link/Link';

const meta = {
  title: 'Feedback/Status Line',
  component: StatusLine,
  args: { type: 'offline', children: 'No connection · data from 14:20' },
  argTypes: {
    type: { control: 'inline-radio', options: ['offline', 'updating', 'stale'] },
    action: { control: false },
  },
} satisfies Meta<typeof StatusLine>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Types: Story = {
  render: () => (
    <div className="flex flex-col gap-12">
      <StatusLine type="offline">No connection · data from 14:20</StatusLine>
      <StatusLine type="updating">Updating…</StatusLine>
      <StatusLine type="stale">Updated 2 hours ago</StatusLine>
    </div>
  ),
};

export const WithAction: Story = {
  args: { action: <Link size="md">Retry</Link> },
};

export const AnnouncesChanges: Story = {
  tags: ['!dev', '!autodocs'],
  args: { type: 'updating', children: 'Updating…' },
  play: async ({ canvas }) => {
    const line = canvas.getByRole('status');
    await expect(line).toHaveAttribute('aria-live', 'polite');
    await expect(line).toHaveTextContent('Updating…');
    await expect(canvas.getAllByRole('status')).toHaveLength(1);
  },
};
