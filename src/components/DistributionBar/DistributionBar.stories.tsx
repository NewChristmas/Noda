import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { DistributionBar } from './DistributionBar';

const spending = [
  { name: 'Housing', value: 980 },
  { name: 'Groceries', value: 540 },
  { name: 'Transport', value: 310 },
  { name: 'Eating out', value: 260 },
  { name: 'Health', value: 150 },
];
const dollars = (value: number) => `$${value.toLocaleString('en-US')}`;

const meta = {
  title: 'Data Display/Distribution Bar',
  component: DistributionBar,
  args: {
    data: spending,
    label: 'Spent in December',
    valueLabel: '$2,240',
    valueFormatter: dollars,
    legend: 'list',
    size: 'md',
  },
  argTypes: {
    legend: { control: 'inline-radio', options: ['list', 'inline', 'hidden'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    label: { control: 'text' },
    valueLabel: { control: 'text' },
  },
  decorators: [
    (Story) => (
      <div className="w-360 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DistributionBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** `maxValue` is the whole budget: what is left stays empty, and the percents count from the budget. */
export const Budget: Story = { args: { label: 'December budget', valueLabel: '$2,240 of $3,000', maxValue: 3000 } };

export const InlineLegend: Story = { args: { legend: 'inline' } };

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      <DistributionBar {...args} size="sm" legend="inline" label="Small" />
      <DistributionBar {...args} size="md" legend="inline" label="Medium" />
      <DistributionBar {...args} size="lg" legend="inline" label="Large" />
    </div>
  ),
};

/** Your own colors: a part keeps its color on every screen of the app. */
export const OwnColors: Story = {
  args: {
    label: 'Storage',
    valueLabel: '148 of 256 GB',
    maxValue: 256,
    valueFormatter: (value: number) => `${value} GB`,
    data: [
      { name: 'Photos', value: 82, color: 'var(--color-chart-series-6)' },
      { name: 'Apps', value: 46, color: 'var(--color-chart-series-4)' },
      { name: 'System', value: 20, color: 'var(--text-color-tertiary)' },
    ],
  },
};

export const DistributionBarInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { maxValue: 4480, legend: 'hidden' },
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole('group', { name: 'Spent in December' });
    const rows = within(group).getAllByRole('listitem');
    await expect(rows).toHaveLength(5);
    await expect(rows[0]).toHaveTextContent('Housing $980 22%');
  },
};
