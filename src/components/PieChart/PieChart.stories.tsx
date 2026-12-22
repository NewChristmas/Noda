import type { Meta, StoryObj } from '@storybook/react-vite';
import { PieChart } from './PieChart';

const rub = (v: number) => `${new Intl.NumberFormat('ru-RU').format(v)} ₽`;
const data = [
  { name: 'Groceries', value: 47300 },
  { name: 'Cafes', value: 29880 },
  { name: 'Transport', value: 19920 },
  { name: 'Shopping', value: 17430 },
  { name: 'Other', value: 9970 },
];
const lastMonth = [
  { name: 'Groceries', value: 41000 },
  { name: 'Cafes', value: 33000 },
  { name: 'Transport', value: 18000 },
  { name: 'Shopping', value: 12000 },
  { name: 'Other', value: 11000 },
];

const meta = {
  title: 'Charts/Pie Chart',
  component: PieChart,
  args: {
    data,
    label: 'Spending by category: groceries are the largest share at 38% of 124 500 ₽.',
    valueFormatter: rub,
    shareOf: 'spending',
    legend: true,
    innerRadius: 0,
  },
  argTypes: {
    data: { control: 'object' },
    nested: { control: 'object' },
    innerRadius: { control: 'text' },
    activeIndex: { control: { type: 'number', min: 0, max: 4 } },
    valueFormatter: { control: false },
  },
} satisfies Meta<typeof PieChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Donut: Story = { args: { innerRadius: '62%', centerValue: '124 500 ₽', centerLabel: 'Spent' } };

export const NestedDonut: Story = { args: { nested: lastMonth, centerValue: '124.5K', centerLabel: 'Spent' } };

export const Hover: Story = { args: { activeIndex: 0 } };

export const DonutHover: Story = {
  args: { innerRadius: '62%', centerValue: '124 500 ₽', centerLabel: 'Spent', activeIndex: 0 },
};

export const NoLegend: Story = {
  args: { legend: false, innerRadius: '62%', centerValue: '124 500 ₽', centerLabel: 'Spent' },
};
