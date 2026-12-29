import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChatLoader } from './ChatLoader';

const meta = {
  title: 'AI/Chat Loader',
  component: ChatLoader,
  args: { type: 'dots', size: 'md' },
  argTypes: {
    type: { control: 'inline-radio', options: ['dots', 'pulse', 'spinner', 'skeleton'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof ChatLoader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllTypes: Story = {
  render: () => (
    <div className="grid w-480 max-w-full grid-cols-2 items-center gap-x-48 gap-y-24">
      {(['dots', 'pulse', 'spinner', 'skeleton'] as const).flatMap((type) =>
        (['sm', 'md'] as const).map((size) => (
          <ChatLoader key={type + size} type={type} size={size} aria-label={`${type} ${size}`} />
        )),
      )}
    </div>
  ),
};

export const Dots: Story = { args: { type: 'dots' } };
export const Spinner: Story = { args: { type: 'spinner', children: 'Searching the docs…' } };
export const Skeleton: Story = { args: { type: 'skeleton' } };
