import type { Meta, StoryObj } from '@storybook/react-vite';
import { Check, CloudArrowUp, ShieldCheck, X } from 'lucevias';
import { Progress, ProgressCircle, type ProgressColor, type ProgressSize } from './Progress';

const meta = {
  title: 'Feedback/Progress',
  component: Progress,
  args: {
    value: 50,
    color: 'default',
    size: 'md',
    label: 'Uploading statement.pdf',
    showValueLabel: true,
    isIndeterminate: false,
  },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100 } },
    color: { control: 'select', options: ['default', 'success', 'warning', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    minValue: { control: 'number' },
    maxValue: { control: 'number' },
  },
  decorators: [
    (Story) => (
      <div className="w-360 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Progress>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Statuses: Story = {
  render: () => (
    <div className="flex flex-col gap-16">
      {(['default', 'success', 'warning', 'danger'] as ProgressColor[]).map((color) => (
        <Progress key={color} color={color} value={75} label={color} showValueLabel />
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-16">
      {(['sm', 'md', 'lg'] as ProgressSize[]).map((size) => (
        <Progress key={size} size={size} value={50} aria-label={`Size ${size}`} />
      ))}
    </div>
  ),
};

export const Indeterminate: Story = { args: { isIndeterminate: true, label: 'Connecting to the bank' } };

export const CustomValueText: Story = { args: { value: 60, label: 'Uploading files', valueLabel: '3 of 5 files' } };

export const Circle: Story = {
  render: () => (
    <div className="flex items-center gap-24">
      {(['sm', 'md', 'lg'] as ProgressSize[]).map((size) => (
        <ProgressCircle key={size} size={size} value={65} showValueLabel aria-label={`Upload ${size}`} />
      ))}
      <ProgressCircle isIndeterminate color="success" aria-label="Connecting" />
    </div>
  ),
};

export const CircleWithIcon: Story = {
  render: () => (
    <div className="flex items-center gap-24">
      <ProgressCircle
        size="sm"
        value={100}
        color="success"
        icon={<Check weight="bold" />}
        aria-label="Statement uploaded"
      />
      <ProgressCircle size="md" value={40} color="danger" icon={<X />} aria-label="Upload failed" />
      <ProgressCircle size="lg" value={75} icon={<ShieldCheck />} aria-label="Protection" />
      <ProgressCircle size="lg" isIndeterminate icon={<CloudArrowUp />} aria-label="Uploading" />
    </div>
  ),
};
