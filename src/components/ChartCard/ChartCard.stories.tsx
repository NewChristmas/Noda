import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChartCard, ChartCardHeader, ChartCardTile, ChartCardTiles } from './ChartCard';

const ranges = ['This quarter', 'This month', 'This year'];
const tiles = [
  { label: 'Starter · avg', value: '270' },
  { label: 'Team · avg', value: '412' },
  { label: 'Business · avg', value: '655' },
];

const meta = {
  title: 'Charts/Chart Card',
  component: ChartCard,
  args: {
    title: 'Revenue per account',
    headline: '742',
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
      <div className="min-h-240 w-480 max-w-full">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 320 } } },
} satisfies Meta<typeof ChartCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <ChartCard {...args}>
      <div aria-hidden className="grid h-120 place-items-center rounded-12 bg-primary text-p3 text-tertiary">
        Chart body
      </div>
      <ChartCardTiles tiles={tiles} />
    </ChartCard>
  ),
};

/** Compact header for the docs hero. */
export const Preview: Story = { render: (args) => <ChartCardHeader {...args} title="Revenue per account" /> };

export const WithUnit: Story = { args: { headline: '8,431', unit: 'total steps' }, render: Preview.render };
export const NoTrend: Story = { args: { delta: undefined }, render: Preview.render };
export const NoRange: Story = { args: { ranges: undefined, defaultRange: undefined }, render: Preview.render };
export const TrendDown: Story = { args: { deltaTrend: 'down', delta: '2.1%' }, render: Preview.render };

export const TileLabelFirst: Story = { render: () => <ChartCardTile label="Starter · avg" value="270" /> };
export const TileValueFirst: Story = {
  render: () => <ChartCardTile layout="value-first" label="Starter · avg" value="270" />,
};
export const TileNoSwatch: Story = { render: () => <ChartCardTile color={false} label="Starter · avg" value="270" /> };
