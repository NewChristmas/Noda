import { expect, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { comparisonColor, comparisonDash } from '../Chart/Chart';
import { LineChart, Sparkline, type SparklineTrend, type SparklineType } from './LineChart';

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
const uneven = [52, 47, 58, 44, 38, 49, 63, 74, 91, 68, 57, 79].map((v, i) => ({
  x: months[i].slice(0, 3),
  spending: v * 1000,
}));
const usd = (v: number) => `$${new Intl.NumberFormat('en-US').format(v)}`;
const monthTitle = (l: unknown) => `${months.find((m) => m.startsWith(String(l)))} 2026`;

const all = [
  { key: 'spending', name: 'Spending' },
  { key: 'income', name: 'Income' },
  { key: 'savings', name: 'Savings' },
];

const meta = {
  title: 'Charts/Line Chart',
  component: LineChart,
  args: {
    data,
    series: all.slice(0, 2),
    label: 'Spending rose from 42 thousand in January to 88 thousand in December; income rose from 30 to 62 thousand.',
    valueFormatter: usd,
    labelFormatter: monthTitle,
    legend: true,
    grid: true,
    minMax: false,
    height: 248,
  },
  argTypes: {
    data: { control: 'object' },
    series: { control: 'object' },
    minMax: { control: 'boolean' },
    referenceLine: { control: 'object' },
    events: { control: 'object' },
    ranges: { control: 'object' },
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
} satisfies Meta<typeof LineChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Arrow keys move the active point along the line and the tooltip follows. */
export const Keyboard: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const plot = canvasElement.querySelector<SVGElement>('svg.recharts-surface')!;
    plot.focus();
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByRole('tooltip')).toHaveTextContent('January 2026'));
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(c.getByRole('tooltip')).toHaveTextContent('February 2026'));
  },
};

export const OneSeries: Story = {
  args: { series: all.slice(0, 1), label: 'Spending rose from 42 thousand in January to 88 thousand in December.' },
};

export const ThreeSeries: Story = {
  args: { series: all, label: 'Spending, income and savings all rose through the year.' },
};

export const Comparison: Story = {
  args: {
    series: [all[0], { key: 'income', name: 'Last month', color: comparisonColor, strokeDasharray: comparisonDash }],
    label: 'Spending is above last month throughout the year.',
  },
};

export const Hover: Story = {
  args: { series: all, activeIndex: 8, label: 'Spending, income and savings all rose through the year.' },
};

/** The lowest and the highest point with their values. Screen readers get them with the name of the chart. */
export const MinMax: Story = {
  args: {
    data: uneven,
    series: all.slice(0, 1),
    minMax: true,
    label: 'Spending went up and down through the year.',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('figure')).toHaveAccessibleDescription(
      /^Spending: lowest \$38,000 \(May 2026\), highest \$91,000 \(September 2026\)\.$/,
    );
  },
};

/** A budget, a goal or an average to compare with. */
export const ReferenceLine: Story = {
  args: {
    data: uneven,
    series: all.slice(0, 1),
    minMax: true,
    referenceLine: { value: 70000, label: 'Budget' },
    label: 'Spending was over the budget in August, September and December.',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('figure')).toHaveAccessibleDescription(/Budget: \$70,000\.$/);
  },
};

/** What happened and when. The tooltip and screen readers name it too. */
export const Events: Story = {
  args: {
    data: uneven,
    series: all.slice(0, 1),
    events: [
      { at: 'Mar', label: 'New laptop' },
      { at: 'Sep', label: 'Moved home' },
    ],
    label: 'Spending rose after the move in September.',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('figure')).toHaveAccessibleDescription(
      'New laptop: March 2026. Moved home: September 2026.',
    );
  },
};

const hours = [210, 205, 214, 220, 218, 226, 240, 690, 940, 880, 410, 238, 224, 219].map((ms, i) => ({
  x: `${i + 6}:00`,
  ms,
}));

/** A stretch of time: what went wrong, what changed just before it, and when it was fixed. */
export const Range: Story = {
  args: {
    data: hours,
    series: [{ key: 'ms', name: 'Response time' }],
    events: [{ at: '12:00', label: 'New version' }],
    ranges: [{ from: '13:00', to: '16:00', label: 'Outage', tone: 'danger' }],
    valueFormatter: (v: number) => `${v} ms`,
    labelFormatter: undefined,
    activeIndex: 8,
    label: 'Response time went up four times after the new version and came back at 17:00.',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('figure')).toHaveAccessibleDescription(
      'New version: 12:00. Outage: from 13:00 to 16:00.',
    );
    await waitFor(() => expect(canvas.getByRole('tooltip')).toHaveTextContent('14:00Outage'));
  },
};

export const NoLegendNoGrid: Story = { args: { legend: false, grid: false } };

const types: SparklineType[] = ['line', 'area'];
const trends: [SparklineTrend, number[]][] = [
  ['up', [20, 24, 22, 30, 27, 36, 33, 42, 40]],
  ['down', [42, 38, 40, 32, 34, 26, 29, 22, 24]],
  ['neutral', [30, 31, 30, 33, 32, 35, 34, 36, 35]],
];

/** Tiny line or area for KPIs and tables; the color follows the trend. */
export const Sparklines: Story = {
  render: () => (
    <div className="flex max-w-440 flex-wrap justify-center gap-x-24 gap-y-16">
      {types.flatMap((type) =>
        trends.map(([trend, d]) => <Sparkline key={type + trend} data={d} type={type} trend={trend} />),
      )}
    </div>
  ),
};
