import type { Meta, StoryObj } from '@storybook/react-vite';
import { Timer } from './Timer';

const meta = {
  title: 'Date & Time/Timer',
  component: Timer,
  args: { duration: 60, autoStart: false, size: 'lg', hideControls: false },
  argTypes: { size: { control: 'inline-radio', options: ['md', 'lg', 'xl'] } },
} satisfies Meta<typeof Timer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-end gap-48">
      {(['md', 'lg', 'xl'] as const).map((size) => <Timer key={size} size={size} duration={90} hideControls aria-label={`Timer ${size}`} />)}
    </div>
  ),
};

export const LongCountdown: Story = { args: { duration: 3725 } };
