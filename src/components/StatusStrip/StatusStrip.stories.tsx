import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { Card } from '../Card/Card';
import { StatusStrip, type StatusStripItem } from './StatusStrip';

/** The last `count` days before January 1, 2027. All of them are fine, except the ones in `events` (how many days ago). */
const days = (count: number, events: Record<number, Partial<StatusStripItem>> = {}): StatusStripItem[] =>
  Array.from({ length: count }, (_, i) => {
    const ago = count - 1 - i;
    const name = new Date(Date.UTC(2027, 0, 1 - ago)).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    });
    return { name, status: 'up', uptime: 1, ...events[ago] };
  });

const outage = { status: 'down', uptime: 0.9708, detail: 'Payments failed for 42 minutes' } as const;
const slow = { status: 'degraded', uptime: 0.9951, detail: 'Slow answers for 7 minutes' } as const;

const meta = {
  title: 'Data Display/Status Strip',
  component: StatusStrip,
  args: {
    label: 'Payments',
    data: days(30, { 19: outage, 18: slow, 6: slow }),
    uptime: 0.9987,
    responseTime: 240,
    startLabel: '30 days ago',
    endLabel: 'Today',
  },
  argTypes: {
    label: { control: 'text' },
    startLabel: { control: 'text' },
    endLabel: { control: 'text' },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    data: { control: false },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-480 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StatusStrip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The strips of the parts stand under the strip of the whole, so a failure lines up with what caused it. */
export const Parts: Story = {
  args: { label: 'All services', defaultExpanded: true },
  render: (args) => (
    <Card className="w-full p-20">
      <StatusStrip {...args}>
        <StatusStrip label="Payments" data={days(30, { 19: outage, 18: slow })} uptime={0.9988} responseTime={240} />
        <StatusStrip label="Sign-in" data={days(30)} uptime={1} responseTime={85} />
        <StatusStrip label="Statements" data={days(30, { 6: slow })} uptime={0.9998} responseTime={1420} />
      </StatusStrip>
    </Card>
  ),
};

/** For an agent a period can be an hour, and `uptime` the share of runs that ended well. */
export const Agents: Story = {
  args: { label: 'Agents' },
  render: () => {
    const hours = (events: Record<number, Partial<StatusStripItem>> = {}): StatusStripItem[] =>
      Array.from({ length: 24 }, (_, hour) => ({
        name: `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`,
        status: 'up',
        uptime: 1,
        ...events[hour],
      }));
    return (
      <Card className="flex w-full flex-col gap-20 p-20">
        <StatusStrip label="Price finder" data={hours()} uptime={1} responseTime={3200} />
        <StatusStrip
          label="Data keeper"
          data={hours({
            9: { status: 'degraded', uptime: 0.94, detail: '3 of 50 runs were repeated' },
            10: { status: 'down', uptime: 0.4, detail: 'The database did not answer' },
            11: { status: 'down', uptime: 0.62, detail: 'The database did not answer' },
          })}
          uptime={0.9567}
          responseTime={5900}
        />
        <StatusStrip
          label="Writer"
          data={hours(
            Object.fromEntries(
              Array.from({ length: 14 }, (_, h) => [
                h,
                { status: 'none', uptime: undefined, detail: 'Started at 2 PM' } as const,
              ]),
            ),
          )}
          uptime={1}
          responseTime={8400}
          startLabel="Midnight"
          endLabel="Now"
        />
      </Card>
    );
  },
};

export const NinetyDays: Story = {
  args: {
    data: days(90, { 71: slow, 43: outage, 42: outage, 41: slow, 6: slow }),
    uptime: 0.9991,
    startLabel: '90 days ago',
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      <StatusStrip {...args} size="sm" label="Small" />
      <StatusStrip {...args} size="md" label="Medium" />
    </div>
  ),
};

export const KeyboardInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole('slider', { name: 'Payments' });
    await expect(slider).toHaveAccessibleDescription('1 down, 2 with problems');
    await expect(screen.queryByRole('tooltip')).toBeNull();

    await userEvent.tab();
    await expect(slider).toHaveFocus();
    await expect(slider).toHaveAttribute('aria-valuetext', 'January 1, Working, 100%');
    await expect(await screen.findByRole('tooltip')).toHaveTextContent('January 1');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());

    // Testing Library can't move a range with the arrows; StatusStrip.touch.test.tsx presses the real keys.
    fireEvent.change(slider, { target: { value: 10 } });
    await expect(slider).toHaveAttribute('aria-valuetext', 'December 13, Down, 97.08%, Payments failed for 42 minutes');
    await expect(await screen.findByRole('tooltip')).toHaveTextContent('Payments failed for 42 minutes');
  },
};

export const PointerInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole('slider');
    const strip = slider.parentElement as HTMLElement;
    const bars = [...strip.querySelectorAll('[data-status]')];
    const over = async (i: number) => {
      const { left, width, top } = bars[i].getBoundingClientRect();
      await userEvent.pointer({ target: strip, coords: { clientX: left + width / 2, clientY: top + 4 } });
    };
    await over(10);
    const tooltip = await screen.findByRole('tooltip');
    await expect(tooltip).toHaveTextContent('December 13');
    // The tooltip stands over the bar it tells about.
    const middle = (el: Element) => {
      const { left, width } = el.getBoundingClientRect();
      return left + width / 2;
    };
    await waitFor(() => expect(Math.abs(middle(tooltip) - middle(bars[10]))).toBeLessThan(2));
    await over(23);
    await expect(tooltip).toHaveTextContent('December 26');
    await waitFor(() => expect(Math.abs(middle(tooltip) - middle(bars[23]))).toBeLessThan(2));

    await userEvent.unhover(strip);
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
  },
};

export const PartsInteraction: Story = {
  ...Parts,
  tags: ['!dev', '!autodocs'],
  args: { label: 'All services', defaultExpanded: false, onExpandedChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('slider', { name: 'Sign-in' })).toBeNull();
    const trigger = canvas.getByRole('button', { name: 'All services' });
    await userEvent.click(trigger);
    await expect(args.onExpandedChange).toHaveBeenLastCalledWith(true);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(await canvas.findByRole('slider', { name: 'Sign-in' })).toHaveAccessibleDescription('No failures');
  },
};
