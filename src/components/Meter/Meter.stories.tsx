import type { Meta, StoryObj } from '@storybook/react-vite';
import { Meter, type MeterColor } from './Meter';

const meta = {
  title: 'Feedback/Meter',
  component: Meter,
  args: {
    value: 7.5,
    minValue: 0,
    maxValue: 10,
    color: 'default',
    size: 'md',
    label: 'Storage',
    valueLabel: '7.5 of 10 GB',
    showScale: false,
  },
  argTypes: {
    color: { control: 'select', options: ['default', 'warning', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
  decorators: [
    (Story) => (
      <div className="w-360 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Meter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithScale: Story = { args: { showScale: true, valueLabel: '7.5 of 10 GB' } };

// Thresholds belong to the product: here warning at 80 % and danger at 95 %.
const byThreshold = (used: number, max: number): MeterColor =>
  used / max >= 0.95 ? 'danger' : used / max >= 0.8 ? 'warning' : 'default';

export const Thresholds: Story = {
  render: () => (
    <div className="flex flex-col gap-16">
      {[5, 8.5, 10].map((used) => (
        <Meter
          key={used}
          value={used}
          maxValue={10}
          label="Storage"
          valueLabel={`${used} of 10 GB`}
          color={byThreshold(used, 10)}
        />
      ))}
    </div>
  ),
};

export const Small: Story = { args: { size: 'sm', value: 3 } };
