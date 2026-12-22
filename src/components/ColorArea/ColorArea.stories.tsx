import { expect } from 'storybook/test';
import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { parseColor } from 'react-aria-components';
import { ColorArea } from './ColorArea';
import { ColorSlider } from '../ColorSlider/ColorSlider';

const meta = {
  title: 'Color/Color Area',
  component: ColorArea,
  args: {
    colorSpace: 'hsb',
    xChannel: 'saturation',
    yChannel: 'brightness',
    defaultValue: parseColor('hsb(210, 90%, 85%)'),
    'aria-label': 'Saturation and brightness',
  },
  argTypes: { colorSpace: { control: 'inline-radio', options: ['hsb', 'hsl', 'rgb'] } },
} satisfies Meta<typeof ColorArea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const WithHueSlider: Story = {
  render: function Render(args) {
    const [color, setColor] = useState(parseColor('hsb(210, 90%, 85%)'));
    return (
      <div className="flex w-240 flex-col gap-16">
        <ColorArea {...args} className="h-200 w-full" defaultValue={undefined} value={color} onChange={setColor} />
        <ColorSlider channel="hue" colorSpace="hsb" aria-label="Hue" value={color} onChange={setColor} />
      </div>
    );
  },
};

/** Figma `State=disabled`: 50% opacity, no interaction. */
export const Disabled: Story = {
  args: { isDisabled: true },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(canvasElement.querySelector('.size-full[data-disabled]')!).opacity).toBe('0.5');
  },
};
