import { expect, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarChart } from './BarChart';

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
const categories = [
  { x: 'Groceries', spending: 68400, income: 52100 },
  { x: 'Cafes', spending: 41200, income: 36800 },
  { x: 'Transport', spending: 33500, income: 38900 },
  { x: 'Shopping', spending: 29800, income: 24300 },
  { x: 'Health', spending: 18600, income: 15200 },
  { x: 'Travel', spending: 12400, income: 9800 },
];
const rub = (v: number) => `${new Intl.NumberFormat('ru-RU').format(v)} ₽`;
const monthTitle = (l: unknown) => `${months.find((m) => m.startsWith(String(l)))} 2026`;
const all = [
  { key: 'spending', name: 'Spending' },
  { key: 'income', name: 'Income' },
  { key: 'savings', name: 'Savings' },
];

const meta = {
  title: 'Charts/Bar Chart',
  component: BarChart,
  args: {
    data,
    series: all.slice(0, 2),
    label: 'Spending rose from 42 thousand in January to 88 thousand in December and stayed above income every month.',
    valueFormatter: rub,
    labelFormatter: monthTitle,
    layout: 'grouped',
    orientation: 'vertical',
    legend: true,
    grid: true,
  },
  argTypes: {
    layout: { control: 'inline-radio', options: ['single', 'grouped', 'stacked'] },
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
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
} satisfies Meta<typeof BarChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Single: Story = {
  args: { layout: 'single', label: 'Spending rose from 42 thousand in January to 88 thousand in December.' },
};

export const Stacked: Story = {
  args: {
    layout: 'stacked',
    series: all,
    label: 'Spending, income and savings stacked: the total grew through the year.',
  },
};

export const Hover: Story = {
  args: {
    layout: 'single',
    activeIndex: 8,
    label: 'Spending rose from 42 thousand in January to 88 thousand in December.',
  },
};

export const Horizontal: Story = {
  args: {
    orientation: 'horizontal',
    data: categories,
    labelFormatter: undefined,
    label: 'Groceries is the largest spending category at 68 400, travel the smallest at 12 400.',
  },
};

export const NoLegendNoGrid: Story = { args: { legend: false, grid: false } };

/** Arrow keys move between months and the tooltip follows. */
export const Keyboard: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    canvasElement.querySelector<SVGElement>('svg.recharts-surface')!.focus();
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByRole('tooltip')).toHaveTextContent('January 2026'));
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(c.getByRole('tooltip')).toHaveTextContent('February 2026'));
  },
};
