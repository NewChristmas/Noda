import type { Meta, StoryObj } from '@storybook/react-vite';
import { seriesColor } from '../Chart/Chart';
import { ChartTooltip } from './ChartTooltip';

const usd = (v: number) => `$${new Intl.NumberFormat('en-US').format(v)}`;
const rows = [
  { name: 'Spending', value: 68400, color: seriesColor(0) },
  { name: 'Income', value: 52100, color: seriesColor(1) },
  { name: 'Savings', value: 31800, color: seriesColor(2) },
];

const meta = {
  title: 'Charts/Chart Tooltip',
  component: ChartTooltip,
  args: { active: true, label: 'September 2026', payload: rows, formatter: usd as never },
  argTypes: { payload: { control: 'object' }, formatter: { control: false }, labelFormatter: { control: false } },
} satisfies Meta<typeof ChartTooltip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** What happened at this point. Line Chart and Area Chart fill it from `events` and `ranges`. */
export const Notes: Story = { args: { notes: ['New version'] } };

export const Series: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-start gap-24">
      {[1, 2, 3].map((n) => (
        <ChartTooltip key={n} {...args} payload={rows.slice(0, n)} />
      ))}
    </div>
  ),
};
