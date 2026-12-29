import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test';
import { SankeyChartCard } from './SankeyChartCard';

const sources = [
  { id: 'focus', label: 'Focus', detail: '32h', color: 'var(--color-chart-series-3)' },
  { id: 'meetings', label: 'Meetings', detail: '18h', color: 'var(--color-chart-series-4)' },
  { id: 'breaks', label: 'Breaks', detail: '12h', color: 'var(--color-chart-series-2)' },
  { id: 'admin', label: 'Admin', detail: '14h', color: 'var(--color-chart-series-1)' },
  { id: 'learning', label: 'Learning', detail: '10h', color: 'var(--color-chart-series-6)' },
];
const targets = [
  { id: 'browsing', label: 'Browsing', detail: '· 22%' },
  { id: 'writing', label: 'Writing', detail: '· 17%' },
  { id: 'messaging', label: 'Messaging', detail: '· 13%' },
  { id: 'productivity', label: 'Productivity', detail: '· 12%' },
  { id: 'email', label: 'Email', detail: '· 8%' },
  { id: 'video', label: 'Video calls', detail: '· 14%' },
  { id: 'else', label: 'Everything else', detail: '· 14%' },
];
const links = [
  ['focus', 'browsing', 10],
  ['focus', 'writing', 6],
  ['focus', 'messaging', 3],
  ['focus', 'productivity', 7],
  ['focus', 'email', 2],
  ['focus', 'else', 4],
  ['meetings', 'messaging', 2],
  ['meetings', 'email', 3],
  ['meetings', 'video', 8],
  ['meetings', 'else', 5],
  ['breaks', 'browsing', 5],
  ['breaks', 'messaging', 4],
  ['breaks', 'else', 3],
  ['admin', 'writing', 6],
  ['admin', 'messaging', 3],
  ['admin', 'productivity', 3],
  ['admin', 'email', 2],
  ['learning', 'browsing', 4],
  ['learning', 'writing', 3],
  ['learning', 'video', 3],
].map(([source, target, value]) => ({ source, target, value })) as { source: string; target: string; value: number }[];

const meta = {
  title: 'Charts/Sankey Chart Card',
  component: SankeyChartCard,
  args: {
    title: 'Tracked time',
    headline: '86h',
    ranges: ['This week', 'This month'],
    defaultRange: 'This week',
    sources,
    targets,
    links,
    axisLabels: true,
    sourceAxisLabel: 'Tracked time',
    targetAxisLabel: 'Share of tracked time',
    formatValue: (v) => `${v}h`,
  },
  argTypes: {
    sources: { control: 'object' },
    targets: { control: 'object' },
    links: { control: 'object' },
    ranges: { control: 'object' },
    active: { control: 'select', options: [null, ...[...sources, ...targets].map((n) => n.id)] },
    axisLabels: { control: 'boolean' },
    formatValue: { control: false },
  },
  parameters: { layout: 'padded', docs: { story: { inline: false, iframeHeight: 520 } } },
} satisfies Meta<typeof SankeyChartCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Hover: Story = { args: { active: 'focus' } };
export const HoverTarget: Story = { args: { active: 'browsing' } };
export const NoAxisLabels: Story = { args: { axisLabels: false } };

/** Compact preview for the docs hero. */
export const Preview: Story = {
  args: { axisLabels: false },
  render: (args) => <SankeyChartCard {...args} className="w-392" />,
};

const header = (canvasElement: HTMLElement) => canvasElement.querySelector('[aria-live]')!.parentElement!;
/** Moves the pointer to a place in the plot, in shares of its width and height. */
const point = (canvasElement: HTMLElement, x: number, y: number) => {
  const plot = canvasElement.querySelector('svg[preserveAspectRatio]')!;
  const box = plot.getBoundingClientRect();
  const at = { clientX: box.left + box.width * x, clientY: box.top + box.height * y };
  fireEvent.pointerMove(plot, at);
  return { plot, at };
};

/** Test-only: a source, a target and a single flow highlight at once, from every side of the chart. */
export const HoverInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const text = header(canvasElement);
    await userEvent.hover(c.getByRole('button', { name: /Meetings/ }));
    await expect(text).toHaveTextContent('Meetings18h');
    await userEvent.hover(c.getByRole('button', { name: /Browsing/ }));
    await expect(text).toHaveTextContent('Browsing19h');
    point(canvasElement, 0.5, 0.05);
    await waitFor(() => expect(text).toHaveTextContent('Focus → Browsing10h'));
    // The thin flow is under a wide one here: the closest middle wins.
    point(canvasElement, 0.97, 0.845);
    await waitFor(() => expect(text).toHaveTextContent('Learning → Video calls3h'));
    await userEvent.unhover(c.getByRole('button', { name: /Browsing/ }));
    fireEvent.pointerLeave(canvasElement.querySelector('svg[preserveAspectRatio]')!.parentElement!);
    await waitFor(() => expect(text).toHaveTextContent('Tracked time86h'));
  },
};

/** Test-only: a press keeps the highlight, the second press or Escape removes it. */
export const PressInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const text = header(canvasElement);
    const admin = c.getByRole('button', { name: /Admin/ });
    await userEvent.click(admin);
    await userEvent.unhover(admin);
    await expect(admin).toHaveAttribute('aria-pressed', 'true');
    await expect(text).toHaveTextContent('Admin14h');
    // Pointing at another one shows it for a while.
    const email = c.getByRole('button', { name: /Email/ });
    await userEvent.hover(email);
    await expect(text).toHaveTextContent('Email7h');
    await userEvent.unhover(email);
    await expect(text).toHaveTextContent('Admin14h');
    await userEvent.click(admin);
    await userEvent.unhover(admin);
    await expect(text).toHaveTextContent('Tracked time86h');
    const { plot, at } = point(canvasElement, 0.5, 0.05);
    fireEvent.click(plot, at);
    fireEvent.pointerLeave(plot.parentElement!);
    await waitFor(() => expect(text).toHaveTextContent('Focus → Browsing10h'));
    await userEvent.tab();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(text).toHaveTextContent('Tracked time86h'));
  },
};
