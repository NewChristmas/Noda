import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, type ButtonSize, type ButtonVariant } from './Button';
import { PlusCircle } from 'lucevias';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Buttons/Button',
  component: Button,
  args: { children: 'Button Title', variant: 'primary', size: 'md' },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'outline', 'ghost', 'danger', 'danger-soft'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const plus = <PlusCircle aria-hidden />;

export const AllVariants: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(4,auto)] items-center gap-16">
      {(['primary', 'secondary', 'tertiary', 'outline', 'ghost', 'danger', 'danger-soft'] as ButtonVariant[]).flatMap(
        (variant) =>
          (['sm', 'md', 'lg'] as ButtonSize[])
            .map((size) => (
              <Button key={variant + size} variant={variant} size={size}>
                Button Title
              </Button>
            ))
            .concat(
              <Button key={`${variant}states`} variant={variant} isPending>
                Pending
              </Button>,
            ),
      )}
    </div>
  ),
};

export const WithIcons: Story = {
  args: {
    children: (
      <>
        {plus}Button Title{plus}
      </>
    ),
  },
};
export const PendingWithIcon: Story = { args: { isPending: true, children: <>{plus}Button Title</> } };
export const Disabled: Story = { args: { isDisabled: true } };
export const Pending: Story = { args: { isPending: true } };

export const ButtonInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onPress: fn() },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Button Title' });
    await userEvent.click(button);
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    button.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onPress).toHaveBeenCalledTimes(3);
  },
};

export const DisabledInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onPress: fn(), isDisabled: true },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button');
    await expect(button).toBeDisabled();
    await userEvent.click(button, { pointerEventsCheck: 0 });
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};

export const PendingInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onPress: fn(), isPending: true },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.getByLabelText('Pending')).toBeInTheDocument();
    await userEvent.click(c.getByRole('button', { name: /Button Title/ }), { pointerEventsCheck: 0 });
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};
