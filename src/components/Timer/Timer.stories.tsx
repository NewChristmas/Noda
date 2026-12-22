import type { Meta, StoryObj } from '@storybook/react-vite';
import { Timer } from './Timer';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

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
      {(['md', 'lg', 'xl'] as const).map((size) => (
        <Timer key={size} size={size} duration={90} hideControls aria-label={`Timer ${size}`} />
      ))}
    </div>
  ),
};

export const LongCountdown: Story = { args: { duration: 3725 } };

export const TimerInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { duration: 3, onComplete: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const reset = c.getByRole('button', { name: 'Reset' });
    await expect(reset).toBeDisabled();
    const timer = c.getByRole('timer');
    const startText = timer.textContent;
    await userEvent.click(c.getByRole('button', { name: 'Start' }));
    await expect(reset).toBeEnabled();
    await waitFor(() => expect(timer.textContent).not.toBe(startText), { timeout: 3000 });
    await userEvent.click(c.getByRole('button', { name: 'Pause' }));
    await expect(reset).toBeEnabled();
    await userEvent.click(reset);
    await expect(c.getByRole('button', { name: 'Start' })).toBeInTheDocument();
    await userEvent.click(c.getByRole('button', { name: 'Start' }));
    await waitFor(() => expect(args.onComplete).toHaveBeenCalledTimes(1), { timeout: 5000 });
    await expect(c.getByRole('button', { name: 'Restart' })).toBeInTheDocument();
  },
};
