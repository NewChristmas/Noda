import type { Meta, StoryObj } from '@storybook/react-vite';
import { ColorSwatch } from './ColorSwatch';

const meta = {
  title: 'Color/Color Swatch',
  component: ColorSwatch,
  args: { color: '#0071c3', shape: 'circle', size: 'lg', isDisabled: false, colorName: 'Blue' },
  argTypes: {
    shape: { control: 'inline-radio', options: ['circle', 'square'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    color: { control: 'color' },
  },
} satisfies Meta<typeof ColorSwatch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Shapes: Story = {
  render: (args) => (
    <div className="flex items-center gap-12">
      <ColorSwatch {...args} shape="circle" />
      <ColorSwatch {...args} shape="square" />
    </div>
  ),
};
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-12">
      {(['sm', 'md', 'lg'] as const).map((s) => (
        <ColorSwatch key={s} {...args} size={s} shape="square" />
      ))}
    </div>
  ),
};
export const Transparent: Story = {
  args: { color: 'rgba(0, 113, 195, 0.4)', colorName: 'Translucent blue', shape: 'square' },
  render: (args) => (
    <div className="flex items-center gap-12">
      <ColorSwatch {...args} />
      <ColorSwatch {...args} color="rgba(0, 0, 0, 0)" colorName="Transparent" />
    </div>
  ),
};
export const LightColor: Story = { args: { color: '#ffffff', colorName: 'White' } };
export const Disabled: Story = { args: { isDisabled: true } };
