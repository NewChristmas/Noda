import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { ColorSlider } from './ColorSlider';

const meta = { title: 'Color/Color Slider', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ColorSlider label={long.label} showValue channel="hue" defaultValue="hsl(0, 100%, 50%)" />
      <ColorSlider label={long.word + long.word} showValue channel="hue" defaultValue="hsl(360, 100%, 50%)" />
      <ColorSlider label="Nothing to see" showValue channel="alpha" defaultValue="hsla(210, 85%, 45%, 0)" />
      <ColorSlider label="White" showValue channel="lightness" defaultValue="hsl(210, 85%, 100%)" />
      <ColorSlider label="Narrow" showValue className="w-120!" channel="alpha" defaultValue="hsla(210, 85%, 45%, 1)" />
    </Edge>
  ),
};
