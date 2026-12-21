import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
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
  },
  argTypes: {
    sources: { control: 'object' },
    targets: { control: 'object' },
    links: { control: 'object' },
    ranges: { control: 'object' },
    active: { control: 'select', options: [null, ...sources.map((s) => s.id)] },
    axisLabels: { control: 'boolean' },
  },
  parameters: { layout: 'padded', docs: { story: { inline: false, iframeHeight: 520 } } },
} satisfies Meta<typeof SankeyChartCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Hover: Story = { args: { active: 'focus' } };
export const NoAxisLabels: Story = { args: { axisLabels: false } };

/** Compact preview for the docs hero. */
export const Preview: Story = {
  args: { axisLabels: false },
  render: (args) => <SankeyChartCard {...args} className="w-392" />,
};

/** Test-only: hovering a source follows its flows. */
export const HoverInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.hover(c.getByRole('button', { name: /Meetings/ }));
    await expect(c.getByText('18h', { selector: '[aria-live] span' })).toBeInTheDocument();
    await userEvent.unhover(c.getByRole('button', { name: /Meetings/ }));
    await expect(c.getByText('86h')).toBeInTheDocument();
  },
};
