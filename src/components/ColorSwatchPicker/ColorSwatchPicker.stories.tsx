import type { Meta, StoryObj } from '@storybook/react-vite';
import { ColorSwatchPicker } from './ColorSwatchPicker';
import { expect, fn, userEvent, within } from 'storybook/test';

const colors = [
  ['#0071c3', 'Blue'],
  ['#00835e', 'Teal'],
  ['#008622', 'Green'],
  ['#577d00', 'Lime'],
  ['#af4e00', 'Orange'],
  ['#cb173c', 'Red'],
  ['#bc2285', 'Magenta'],
  ['#8346d1', 'Purple'],
  ['#5a52e9', 'Indigo'],
  ['#64748b', 'Slate'],
  ['#1e293b', 'Ink'],
  ['#ffffff', 'White'],
] as const;

const meta = {
  title: 'Color/Color Swatch Picker',
  component: ColorSwatchPicker,
  args: { layout: 'stack', shape: 'circle', size: 'md', defaultValue: '#0071c3', 'aria-label': 'Card color' },
  argTypes: {
    layout: { control: 'inline-radio', options: ['stack', 'grid'] },
    shape: { control: 'inline-radio', options: ['circle', 'square'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  render: (args) => (
    <ColorSwatchPicker {...args}>
      {colors.slice(0, args.layout === 'grid' ? 12 : 8).map(([c, n]) => (
        <ColorSwatchPicker.Item key={c} color={c} colorName={n} />
      ))}
    </ColorSwatchPicker>
  ),
} satisfies Meta<typeof ColorSwatchPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Grid: Story = { args: { layout: 'grid', size: 'lg' } };
export const Squares: Story = { args: { shape: 'square', size: 'lg' } };
export const Small: Story = { args: { size: 'sm' } };
export const DisabledItem: Story = {
  render: (args) => (
    <ColorSwatchPicker {...args}>
      <ColorSwatchPicker.Item color="#0071c3" colorName="Blue" />
      <ColorSwatchPicker.Item color="#008622" colorName="Green" isDisabled />
      <ColorSwatchPicker.Item color="#cb173c" colorName="Red" />
    </ColorSwatchPicker>
  ),
};

export const ColorSwatchPickerInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const options = c.getAllByRole('option');
    await expect(options[0]).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(options[1]);
    await expect(options[1]).toHaveAttribute('aria-selected', 'true');
    await expect(options[0]).toHaveAttribute('aria-selected', 'false');
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};
