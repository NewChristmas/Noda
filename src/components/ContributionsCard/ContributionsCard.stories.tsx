import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { ContributionsCard, type ContributionLevel } from './ContributionsCard';

// Deterministic pseudo-random levels (linear congruential generator).
let seed = 7;
const next = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};
const weeks = Array.from({ length: 53 }, () =>
  Array.from({ length: 7 }, () => Math.floor(next() ** 1.4 * 5) as ContributionLevel),
);
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const stats = [
  { label: 'Lifetime tokens', value: '9B' },
  { label: 'Peak tokens', value: '562.7M' },
  { label: 'Longest task', value: '12h 54m' },
  { label: 'Top streak', value: '62 days' },
];

const meta = {
  title: 'Charts/Contributions Card',
  component: ContributionsCard,
  args: {
    title: 'Contributions this year',
    headline: '958',
    delta: '14.8%',
    stats,
    weeks,
    months,
    defaultPeriod: 'weekly',
    sectionLabel: 'Activity',
  },
  argTypes: {
    stats: { control: 'object' },
    weeks: { control: 'object' },
    months: { control: 'object' },
    period: { control: 'inline-radio', options: ['weekly', 'monthly', 'yearly'] },
  },
  parameters: { layout: 'padded', docs: { story: { inline: false, iframeHeight: 360 } } },
} satisfies Meta<typeof ContributionsCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Yearly: Story = { args: { period: 'yearly' } };
/** Compact preview for the docs hero. */
export const Preview: Story = {
  args: { stats: stats.slice(0, 2), weeks: weeks.slice(0, 26), months: months.slice(0, 6) },
  render: (args) => <ContributionsCard {...args} className="w-392" />,
};
export const FewStats: Story = { args: { stats: stats.slice(0, 2) } };

/** Test-only: the period switch is a radio group. */
export const PeriodInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('radio', { name: 'Monthly' }));
    await expect(c.getByRole('radio', { name: 'Monthly' })).toBeChecked();
  },
};
