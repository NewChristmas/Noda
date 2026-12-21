import type { Meta, StoryObj } from '@storybook/react-vite';
import { RadarChart } from './RadarChart';

const axes = ['Groceries', 'Cafes', 'Transport', 'Shopping', 'Health', 'Travel'];
const october = [85, 62, 48, 80, 30, 58];
const november = [58, 75, 66, 52, 62, 40];
const data = axes.map((x, i) => ({ x, october: october[i], november: november[i] }));

const meta = {
  title: 'Charts/Radar Chart',
  component: RadarChart,
  args: {
    data,
    series: [{ key: 'october', name: 'October' }],
    label: 'October spending is strongest in groceries and shopping and weakest in health.',
    legend: true,
  },
  argTypes: { data: { control: 'object' }, series: { control: 'object' }, valueFormatter: { control: false } },
  decorators: [
    (Story) => (
      <div className="w-480 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RadarChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const TwoSeries: Story = {
  args: {
    series: [
      { key: 'october', name: 'October' },
      { key: 'november', name: 'November' },
    ],
    label: 'October is strongest in groceries and shopping; November in cafes and health.',
  },
};

export const NoLegend: Story = { args: { legend: false } };
