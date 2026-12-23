import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconButton, type IconButtonSize, type IconButtonVariant } from './IconButton';
import { Bell, PlusCircle } from 'lucevias';
import { expect, fn, userEvent, within } from 'storybook/test';

const plus = <PlusCircle aria-hidden />;

const meta = {
  title: 'Buttons/Icon Button',
  component: IconButton,
  args: { icon: plus, variant: 'primary', size: 'md', 'aria-label': 'Add' },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'outline', 'ghost', 'danger', 'danger-soft', 'glass'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof IconButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllVariants: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(4,auto)] items-center justify-start gap-16">
      {(
        ['primary', 'secondary', 'tertiary', 'outline', 'ghost', 'danger', 'danger-soft'] as IconButtonVariant[]
      ).flatMap((variant) =>
        (['sm', 'md', 'lg'] as IconButtonSize[])
          .map((size) => <IconButton key={variant + size} variant={variant} size={size} aria-label="Add" icon={plus} />)
          .concat(<IconButton key={`${variant}d`} variant={variant} isDisabled aria-label="Add" icon={plus} />),
      )}
    </div>
  ),
};

export const Disabled: Story = { args: { isDisabled: true } };

export const Pending: Story = { args: { isPending: true } };

export const WithDot: Story = {
  args: { variant: 'tertiary', icon: <Bell aria-hidden />, 'aria-label': 'Notifications, 3 new', dot: true },
};

export const IconButtonInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onPress: fn() },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Add' }));
    await expect(args.onPress).toHaveBeenCalledTimes(1);
  },
};
