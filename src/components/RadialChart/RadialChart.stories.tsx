import type { Meta, StoryObj } from '@storybook/react-vite';
import { RadialChart } from './RadialChart';

const single = [{ name: 'Groceries limit', value: 72 }];
const multi = [
  { name: 'Groceries limit', value: 72 },
  { name: 'Cafes limit', value: 54 },
  { name: 'Travel limit', value: 31 },
];

const meta = {
  title: 'Charts/Radial Chart',
  component: RadialChart,
  args: {
    data: single,
    size: 'md',
    legend: true,
    gauge: false,
    centerLabel: 'of limit',
    label: 'Groceries limit: 72% used.',
  },
  argTypes: {
    data: { control: 'object' },
    size: { control: 'inline-radio', options: ['md', 'lg'] },
  },
} satisfies Meta<typeof RadialChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const SingleLarge: Story = { args: { size: 'lg' } };

export const Multi: Story = { args: { data: multi, label: 'Groceries limit 72% used, cafes 54%, travel 31%.' } };

export const MultiLarge: Story = {
  args: { data: multi, size: 'lg', label: 'Groceries limit 72% used, cafes 54%, travel 31%.' },
};

export const Gauge: Story = { args: { gauge: true } };

export const GaugeLarge: Story = { args: { gauge: true, size: 'lg' } };

export const NoLegend: Story = { args: { legend: false } };
