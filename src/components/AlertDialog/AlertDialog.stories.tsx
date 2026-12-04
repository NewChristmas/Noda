import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button';
import { ModalTrigger } from '../Modal/Modal';
import { AlertDialog, type AlertDialogStatus } from './AlertDialog';

const meta = {
  title: 'Overlays/Alert Dialog',
  component: AlertDialog,
  args: { status: 'danger', title: 'Delete the card?', children: 'Payments set up with this card will stop. You cannot undo this.', confirmLabel: 'Delete card' },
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
      <Button>Open</Button>
      <AlertDialog {...args} status={status} {...extra} />
    </ModalTrigger>
  ),
});

export const Default: Story = open('default', { title: 'Save the changes?', children: 'The template will be updated for everyone.', confirmLabel: 'Save' });
export const Warning: Story = open('warning', { title: 'Pay a bill over the limit?', children: 'This payment is above your monthly limit of 100 000 ₽.', confirmLabel: 'Pay anyway' });
export const Danger: Story = open('danger');
export const WithoutIcon: Story = open('danger', { icon: false });
