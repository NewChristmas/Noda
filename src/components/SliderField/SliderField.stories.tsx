import type { Meta, StoryObj } from '@storybook/react-vite';
import { SliderField, type SliderFieldProps } from './SliderField';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Forms/Slider Field',
  component: SliderField,
  args: {
    label: 'Header gradient density',
    size: 'md',
    defaultValue: 65,
    minValue: 0,
    maxValue: 100,
    step: 1,
    isDisabled: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    ticks: { control: 'object', description: '`true` for a tick per step, or a number of ticks.' },
    unit: { control: 'text' },
    detents: { control: 'number', description: 'Number of notches the value snaps to, ends included.' },
  },
  render: (args: SliderFieldProps) => (
    <div className="w-320">
      <SliderField {...args} />
    </div>
  ),
} satisfies Meta<SliderFieldProps>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const WithTicks: Story = {
  args: { label: 'Size', unit: 'px', defaultValue: 40, minValue: 16, maxValue: 64, step: 2, ticks: true },
};
export const Sizes: Story = {
  render: (args) => (
    <div className="flex w-320 flex-col gap-12">
      <SliderField {...args} size="sm" label="Small" />
      <SliderField {...args} size="md" label="Medium" />
      <SliderField {...args} size="lg" label="Large" />
    </div>
  ),
};
export const Detents: Story = {
  render: () => (
    <div className="flex w-320 flex-col gap-8">
      <SliderField label="Intensity" defaultValue={1.5} minValue={0} maxValue={2} detents={9} />
      <SliderField label="Origin X" defaultValue={0.5} minValue={0} maxValue={1} detents={11} />
      <SliderField label="Particle count" defaultValue={16000} minValue={0} maxValue={40000} detents={11} />
    </div>
  ),
};
export const Formatted: Story = {
  args: {
    label: 'Opacity',
    defaultValue: 0.8,
    minValue: 0,
    maxValue: 1,
    step: 0.05,
    formatOptions: { style: 'percent' },
  },
};
export const Settings: Story = {
  render: () => (
    <div className="flex w-320 flex-col gap-8">
      <SliderField label="Corner radius" unit="px" defaultValue={12} maxValue={32} />
      <SliderField label="Blur" unit="px" defaultValue={24} maxValue={80} step={4} ticks />
      <SliderField label="Duration" unit="ms" defaultValue={300} maxValue={1000} step={50} ticks={11} />
    </div>
  ),
};
export const Disabled: Story = { args: { isDisabled: true } };

export const SliderFieldInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const thumb = within(canvasElement).getByRole('slider');
    await expect(thumb).toHaveValue('65');
    thumb.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(thumb).toHaveValue('64');
    await expect(args.onChange).toHaveBeenLastCalledWith(64);
    await userEvent.keyboard('{Home}');
    await expect(thumb).toHaveValue('0');
  },
};
