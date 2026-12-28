import { expect, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ComposedChart } from './ComposedChart';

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
const data = months.map((m, i) => ({
  x: m.slice(0, 3),
  spending: Math.round(spending[i] * 1000),
  income: Math.round(income[i] * 1000),
}));
const rub = (v: number) => `${new Intl.NumberFormat('ru-RU').format(v)} ₽`;
const monthTitle = (l: unknown) => `${months.find((m) => m.startsWith(String(l)))} 2026`;

const meta = {
  title: 'Charts/Composed Chart',
  component: ComposedChart,
  args: {
    data,
    bar: { key: 'spending', name: 'Spending' },
    line: { key: 'income', name: 'Income' },
    label:
      'Spending, shown as bars, rose from 42 to 88 thousand; income, shown as a line, rose from 30 to 62 thousand.',
    valueFormatter: rub,
    labelFormatter: monthTitle,
    legend: true,
    grid: true,
  },
  argTypes: {
    data: { control: 'object' },
    bar: { control: 'object' },
    line: { control: 'object' },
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
} satisfies Meta<typeof ComposedChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Hover: Story = { args: { activeIndex: 8 } };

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
