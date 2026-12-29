import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button';
import { ModalTrigger } from '../Modal/Modal';
import { AlertDialog, type AlertDialogStatus } from './AlertDialog';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';

const meta = {
  title: 'Overlays/Alert Dialog',
  component: AlertDialog,
  args: {
    status: 'danger',
    title: 'Delete the card?',
    children: 'Payments set up with this card will stop. You cannot undo this.',
    confirmLabel: 'Delete card',
  },
  argTypes: {
    status: { control: 'inline-radio', options: ['default', 'warning', 'danger'] },
    icon: { control: 'boolean', mapping: { true: undefined, false: false } },
    isKeyboardDismissDisabled: { control: 'boolean' },
  },
  parameters: { docs: { story: { inline: false, iframeHeight: 360 } } },
} satisfies Meta<typeof AlertDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <ModalTrigger>
      <Button variant="danger-soft">Delete card</Button>
      <AlertDialog {...args} />
    </ModalTrigger>
  ),
};

const open = (status: AlertDialogStatus, extra: Partial<Story['args']> = {}): Story => ({
  render: (args) => (
    <ModalTrigger defaultOpen>
      <Button>{extra.confirmLabel ?? args.confirmLabel}</Button>
      <AlertDialog {...args} status={status} {...extra} />
    </ModalTrigger>
  ),
});

export const Default: Story = open('default', {
  title: 'Save the changes?',
  children: 'The template will be updated for everyone.',
  confirmLabel: 'Save',
});
export const Warning: Story = open('warning', {
  title: 'Pay a bill over the limit?',
  children: 'This payment is above your monthly limit of $1,000.',
  confirmLabel: 'Pay anyway',
});
export const Danger: Story = open('danger');
export const WithoutIcon: Story = open('danger', { icon: false });

export const AlertDialogInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  args: { onConfirm: fn(), onCancel: fn() },
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Delete card' });
    await userEvent.click(trigger);
    let dialog = await screen.findByRole('alertdialog');
    // Danger: focus starts on Cancel, the safe action.
    await waitFor(() => expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus());
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await expect(args.onCancel).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    await userEvent.click(trigger);
    dialog = await screen.findByRole('alertdialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete card' }));
    await expect(args.onConfirm).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  },
};
