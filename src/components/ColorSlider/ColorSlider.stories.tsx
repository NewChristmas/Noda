import { expect } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { parseColor } from 'react-aria-components';
import { ColorSlider } from './ColorSlider';

const meta = {
  title: 'Color/Color Slider',
  component: ColorSlider,
  args: {
    channel: 'hue',
    label: 'Hue',
    showValue: true,
    colorSpace: 'hsl',
    defaultValue: parseColor('hsl(210, 85%, 45%)'),
  },
  argTypes: {
    channel: { control: 'select', options: ['hue', 'saturation', 'lightness', 'alpha'] },
    colorSpace: { control: 'inline-radio', options: ['hsl', 'hsb', 'rgb'] },
  },
  render: (args) => (
    <div className="w-280">
      <ColorSlider {...args} />
    </div>
  ),
} satisfies Meta<typeof ColorSlider>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Channels: Story = {
  render: (args) => (
    <div className="flex w-280 flex-col gap-16">
      <ColorSlider {...args} channel="hue" label="Hue" />
      <ColorSlider {...args} channel="saturation" label="Saturation" />
      <ColorSlider {...args} channel="lightness" label="Lightness" />
      <ColorSlider {...args} channel="alpha" label="Opacity" defaultValue={parseColor('hsla(210, 85%, 45%, 0.8)')} />
    </div>
  ),
};
export const Alpha: Story = {
  args: { channel: 'alpha', label: 'Opacity', defaultValue: parseColor('hsla(210, 85%, 45%, 0.6)') },
};
export const WithoutLabel: Story = { args: { label: undefined, showValue: false } };

/** Figma `State=disabled`: 50% opacity, no interaction. */
export const Disabled: Story = {
  args: { isDisabled: true },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(canvasElement.querySelector('.relative[data-disabled]')!).opacity).toBe('0.5');
  },
};
