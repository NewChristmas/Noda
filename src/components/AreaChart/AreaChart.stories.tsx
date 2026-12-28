import type { Meta, StoryObj } from '@storybook/react-vite';
import { AreaChart } from './AreaChart';

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const spending = [42, 48, 45, 56, 61, 58, 67, 72, 68.4, 78, 84, 88];
const income = [30, 34, 38, 36, 41, 47, 44, 50, 52.1, 53, 58, 62];
const savings = [18, 22, 20, 27, 25, 31, 35, 33, 31.8, 42, 40, 46];
const data = months.map((m, i) => ({
  x: m.slice(0, 3),
  spending: Math.round(spending[i] * 1000),
  income: Math.round(income[i] * 1000),
  savings: Math.round(savings[i] * 1000),
}));
const rub = (v: number) => `${new Intl.NumberFormat('ru-RU').format(v)} ₽`;
const monthTitle = (l: unknown) => `${months.find((m) => m.startsWith(String(l)))} 2026`;

const all = [
  { key: 'spending', name: 'Spending' },
  { key: 'income', name: 'Income' },
  { key: 'savings', name: 'Savings' },
];

const meta = {
  title: 'Charts/Area Chart',
  component: AreaChart,
  args: {
    data,
    series: all.slice(0, 1),
    label: 'Spending rose from 42 thousand in January to 88 thousand in December.',
    valueFormatter: rub,
    labelFormatter: monthTitle,
    legend: true,
    grid: true,
    height: 248,
  },
  argTypes: {
    data: { control: 'object' },
    series: { control: 'object' },
    activeIndex: { control: { type: 'number', min: 0, max: 11 } },
    valueFormatter: { control: false },
    labelFormatter: { control: false },
    tickFormatter: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-480 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AreaChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const TwoSeries: Story = {
  args: { series: all.slice(0, 2), label: 'Spending and income both rose through the year.' },
};

export const ThreeSeries: Story = {
  args: { series: all, label: 'Spending, income and savings all rose through the year.' },
};

export const Hover: Story = {
  args: { series: all.slice(0, 2), activeIndex: 8, label: 'Spending and income both rose through the year.' },
};

export const NoLegendNoGrid: Story = { args: { legend: false, grid: false } };
