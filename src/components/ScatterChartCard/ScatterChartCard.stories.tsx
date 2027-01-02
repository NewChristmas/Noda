import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ScatterChartCard, type ScatterSeries } from './ScatterChartCard';

const pts = (rows: number[][], names: string[]) => rows.map(([x, y, z], i) => ({ x, y, z, name: names[i] }));

const series: ScatterSeries[] = [
  {
    name: 'Starter',
    color: 'var(--color-chart-series-3)',
    points: pts(
      [
        [12, 180, 3],
        [18, 230, 6],
        [24, 200, 3],
        [30, 280, 5],
        [36, 250, 4],
        [42, 310, 4],
      ],
      ['Acme', 'Birch', 'Cobalt', 'Delta', 'Ember', 'Fjord'],
    ),
  },
  {
    name: 'Growth',
    color: 'var(--color-chart-series-1)',
    points: pts(
      [
        [46, 690, 5],
        [55, 840, 6],
        [62, 780, 4],
        [68, 960, 7],
        [75, 910, 5],
        [84, 1030, 6],
      ],
      ['Garnet', 'Harbor', 'Indigo', 'Juniper', 'Kestrel', 'Lumen'],
    ),
  },
  {
    name: 'Scale',
    color: 'var(--color-chart-series-4)',
    points: pts(
      [
        [80, 1350, 6],
        [86, 1550, 8],
        [92, 1400, 6],
        [97, 1650, 8],
      ],
      ['Meridian', 'Nimbus', 'Orbit', 'Northwind'],
    ),
  },
];

const meta = {
  title: 'Charts/Scatter Chart Card',
  component: ScatterChartCard,
  args: {
    title: 'Revenue per account',
    headline: '742',
    delta: '6.8%',
    ranges: ['This quarter', 'This month', 'This year'],
    series,
    bubble: true,
    xLabel: 'Sessions',
    yLabel: 'Revenue',
    format: (y: number) => `$${y.toLocaleString('en')}`,
    label:
      'Revenue per account against sessions for three plans: Starter up to 310 dollars, Growth up to 1,030, Scale up to 1,650.',
  },
  argTypes: {
    series: { control: 'object' },
    active: { control: 'object' },
    format: { control: false },
    onActiveChange: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-576 max-w-full">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 440 } } },
} satisfies Meta<typeof ScatterChartCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const NoBubble: Story = { args: { bubble: false } };
export const Hover: Story = { args: { defaultActive: { series: 2, point: 3 } } };
export const HoverNoBubble: Story = { args: { bubble: false, defaultActive: { series: 2, point: 3 } } };

export const HoverInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await new Promise((r) => setTimeout(r, 300)); // points are re-created once the plot has its real width
    const dot = c.getByRole('img', { name: /Northwind, Scale/ });
    await userEvent.hover(dot);
    await waitFor(() => expect(c.getByText('Northwind · Scale')).toBeInTheDocument());
    await userEvent.unhover(dot);
    await waitFor(() => expect(c.getByText('Revenue per account')).toBeInTheDocument());
  },
};

/** The bubble with the highest value is drawn whole. */
export const TopBubbleInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { defaultActive: { series: 2, point: 3 } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => {
      const dot = c.getByRole('img', { name: /Northwind, Scale/ }) as unknown as SVGCircleElement;
      // Half of the 2 px outline goes outside of the dot. Not from getBoundingClientRect(): Firefox counts the outline in, Chromium doesn't.
      expect(dot.cy.baseVal.value - dot.r.baseVal.value - 1).toBeGreaterThanOrEqual(0);
    });
  },
};
