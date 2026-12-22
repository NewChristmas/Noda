import type { Meta, StoryObj } from '@storybook/react-vite';
import { FunnelChartCard } from './FunnelChartCard';

const steps = [
  { name: 'Link opened', value: 197 },
  { name: 'Started', value: 110 },
  { name: 'Completed', value: 77 },
  { name: 'Converted', value: 38 },
];

const meta = {
  title: 'Charts/Funnel Chart Card',
  component: FunnelChartCard,
  args: {
    title: 'Sign-up funnel',
    headline: '197',
    delta: '5.2%',
    ranges: ['Last 7 days', 'Last 30 days'],
    steps,
    shape: 'eased',
    mono: false,
    chartLabel: 'Sign-up funnel: 197 opened the link, 110 started, 77 completed, 38 converted.',
  },
  argTypes: {
    shape: { control: 'inline-radio', options: ['eased', 'sharp'] },
    steps: { control: 'object' },
    tiles: { control: 'object' },
  },
  decorators: [
    (Story) => (
      <div className="w-672 max-w-full">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 360 } } },
} satisfies Meta<typeof FunnelChartCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Eased: Story = {};
export const Sharp: Story = { args: { shape: 'sharp' } };
export const EasedMono: Story = { args: { mono: true } };
export const SharpMono: Story = { args: { shape: 'sharp', mono: true } };
