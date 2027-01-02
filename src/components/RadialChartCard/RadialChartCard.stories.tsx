import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { RadialChartCard } from './RadialChartCard';

const rings = [
  { name: 'Chrome', value: 100 },
  { name: 'Safari', value: 73 },
  { name: 'Firefox', value: 68 },
];
const single = [{ name: 'Visitors', value: 63 }];
const goalTiles = [
  { label: 'Visitors', value: '1,260' },
  { label: 'Goal', value: '2,000' },
];
const goal = {
  headline: '1,260',
  data: single,
  tiles: goalTiles,
  chartLabel: '1,260 of 2,000 visitors, 63% of the goal.',
};

const meta = {
  title: 'Charts/Radial Chart Card',
  component: RadialChartCard,
  args: {
    title: 'Visitors',
    headline: '662',
    delta: '5.2%',
    ranges: ['Last 7 days', 'Last 30 days'],
    variant: 'rings',
    data: rings,
    tiles: [
      { label: 'Chrome', value: '275' },
      { label: 'Safari', value: '200' },
      { label: 'Firefox', value: '187' },
    ],
    centerLabel: 'of goal',
    chartLabel: 'Chrome 275 visitors, Safari 200, Firefox 187.',
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['rings', 'gauge', 'solid'] },
    data: { control: 'object' },
    tiles: { control: 'object' },
  },
  decorators: [
    (Story) => (
      <div className="w-448 max-w-full">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 420 } } },
} satisfies Meta<typeof RadialChartCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Rings: Story = {};
export const Gauge: Story = { args: { variant: 'gauge', ...goal } };
export const Solid: Story = { args: { variant: 'solid', ...goal } };

/** Only a tile that has a ring has a mark. */
export const GoalWithoutMarkInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: Solid.args,
  play: async ({ canvasElement }) => {
    const tiles = within(canvasElement);
    const mark = (label: string) => tiles.getByText(label, { selector: '[role=group] span' }).previousElementSibling;
    await expect(mark('Visitors')).not.toBeNull();
    await expect(mark('Goal')).toBeNull();
  },
};
