import type { Meta, StoryObj } from '@storybook/react-vite';
import { CursorFollow } from './CursorFollow';

const meta = {
  title: 'Animation/Cursor Follow',
  component: CursorFollow,
  args: { variant: 'spring' },
  argTypes: { variant: { control: 'inline-radio', options: ['simple', 'spring'] } },
} satisfies Meta<typeof CursorFollow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <CursorFollow
      {...args}
      className="flex h-240 w-400 items-center justify-center rounded-16 bg-secondary text-p2 text-secondary"
    >
      Move the pointer here
    </CursorFollow>
  ),
};

export const CustomFollower: Story = {
  render: () => (
    <CursorFollow
      follower={<span className="block rounded-full bg-accent px-12 py-4 text-c1 text-on-color">View</span>}
      className="flex h-240 w-400 items-center justify-center rounded-16 bg-secondary text-p2 text-secondary"
    >
      A label instead of a dot
    </CursorFollow>
  ),
};
