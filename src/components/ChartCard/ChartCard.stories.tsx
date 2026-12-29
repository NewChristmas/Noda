import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarChart } from '../BarChart/BarChart';
import { LineChart } from '../LineChart/LineChart';
import { Surface } from '../Surface/Surface';
import { ChartCard, ChartCardTile, ChartCardTiles, type ChartCardTileProps } from './ChartCard';

const weeks = [512, 548, 530, 575, 602, 588, 631, 660, 645, 690, 718, 742].map((revenue, i) => ({
  x: `W${i + 1}`,
  revenue,
}));
const ranges = ['This quarter', 'This month', 'This year'];
const tiles = [
  { label: 'Starter · avg', value: '$270' },
  { label: 'Team · avg', value: '$412' },
  { label: 'Business · avg', value: '$655' },
];

const meta = {
  title: 'Charts/Chart Card',
  component: ChartCard,
  args: {
    title: 'Revenue per account',
    headline: '$742',
    delta: '6.8%',
    deltaTrend: 'up',
    ranges,
    defaultRange: 'This quarter',
    rangeLabel: 'Period',
  },
  argTypes: {
    deltaTrend: { control: 'inline-radio', options: ['up', 'down', 'neutral'] },
    ranges: { control: 'object' },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-480 max-w-full">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 400 } } },
} satisfies Meta<typeof ChartCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <ChartCard {...args}>
      <BarChart
        data={weeks}
        series={[{ key: 'revenue', name: 'Revenue' }]}
        label="Revenue per account grew from $512 in the first week of the quarter to $742 in the last one."
        height={160}
        legend={false}
        valueFormatter={(v) => `$${v}`}
      />
      <ChartCardTiles tiles={tiles} />
    </ChartCard>
  ),
};

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const steps = [7820, 8460, 7950, 9120, 8740, 9680, 7247].map((value, i) => ({ x: days[i], steps: value }));

/** Card with a header and a chart, for the docs hero. */
export const Preview: Story = {
  render: (args) => (
    <ChartCard {...args}>
      <LineChart
        data={weeks}
        series={[{ key: 'revenue', name: 'Revenue' }]}
        label="Revenue per account grew from $512 in the first week of the quarter to $742 in the last one."
        height={160}
        legend={false}
        valueFormatter={(v) => `$${v}`}
      />
    </ChartCard>
  ),
};

export const WithUnit: Story = {
  args: {
    title: 'Daily steps',
    headline: '8,431',
    unit: 'steps a day',
    ranges: ['This week', 'Last week'],
    defaultRange: 'This week',
  },
  render: (args) => (
    <ChartCard {...args}>
      <BarChart
        data={steps}
        series={[{ key: 'steps', name: 'Steps' }]}
        layout="single"
        label="Steps by day of the week: from 7,247 on Sunday to 9,680 on Saturday."
        height={160}
        legend={false}
        valueFormatter={(v) => v.toLocaleString('en-US')}
      />
    </ChartCard>
  ),
};
export const NoTrend: Story = { args: { delta: undefined }, render: Preview.render };
export const NoRange: Story = { args: { ranges: undefined, defaultRange: undefined }, render: Preview.render };
export const TrendDown: Story = { args: { deltaTrend: 'down', delta: '2.1%' }, render: Preview.render };

// A tile lies on the grey surface of a card.
const tile = (props?: Partial<ChartCardTileProps>) => (
  <Surface variant="secondary" className="w-240 p-16">
    <ChartCardTile label="Starter · avg" value="$270" {...props} />
  </Surface>
);
export const TileLabelFirst: Story = { render: () => tile() };
export const TileValueFirst: Story = { render: () => tile({ layout: 'value-first' }) };
export const TileNoSwatch: Story = { render: () => tile({ color: false }) };
