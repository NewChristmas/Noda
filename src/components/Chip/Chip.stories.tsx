import type { Meta, StoryObj } from '@storybook/react-vite';
import { Chip, type ChipColor, type ChipSize, type ChipVariant } from './Chip';
import { Tag } from 'lucevias';
import { expect, fn, userEvent, within } from 'storybook/test';

const colors: ChipColor[] = [
  'default',
  'blue',
  'teal',
  'green',
  'lime',
  'yellow',
  'orange',
  'red',
  'magenta',
  'purple',
  'indigo',
];

const meta = {
  title: 'Data Display/Chip',
  component: Chip,
  args: { children: 'Design', variant: 'soft', color: 'default', size: 'md', isDisabled: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['soft', 'outline', 'solid'] },
    color: { control: 'select', options: colors },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    startContent: { control: false },
    onRemove: { action: 'remove' },
    onPress: { action: 'press' },
  },
} satisfies Meta<typeof Chip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllColors: Story = {
  render: () => (
    <div className="flex max-w-440 flex-col gap-24">
      {(['soft', 'outline', 'solid'] as ChipVariant[]).map((variant) => (
        <div key={variant} className="flex flex-wrap gap-8">
          {colors.map((color) => (
            <Chip key={color} color={color} variant={variant}>
              {color}
            </Chip>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-12">
      {(['sm', 'md', 'lg'] as ChipSize[]).map((size) => (
        <Chip key={size} size={size} startContent={<Tag aria-hidden />} onRemove={() => {}}>
          {size}
        </Chip>
      ))}
    </div>
  ),
};

export const Removable: Story = { args: { children: 'aleksey@example.com', onRemove: () => {} } };
export const Pressable: Story = { args: { children: 'Last 30 days', onPress: () => {} } };
export const Disabled: Story = {
  args: { children: 'Disabled', onPress: () => {}, onRemove: () => {}, isDisabled: true },
};

export const ChipInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onPress: fn(), onRemove: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Design' }));
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    await userEvent.click(c.getByRole('button', { name: 'Remove Design' }));
    await expect(args.onRemove).toHaveBeenCalledTimes(1);
    await expect(args.onPress).toHaveBeenCalledTimes(1);
  },
};
