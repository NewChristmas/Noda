import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button';
import { Modal, ModalBody, ModalFooter, ModalHeader, ModalTrigger, type ModalSize } from './Modal';

const meta = {
  title: 'Overlays/Modal',
  component: Modal,
  args: { size: 'md', isDismissable: true },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    isDismissable: { control: 'boolean' },
    isKeyboardDismissDisabled: { control: 'boolean' },
  },
  parameters: { docs: { story: { inline: false, iframeHeight: 460 } } },
} satisfies Meta<typeof Modal>;
export default meta;
type Story = StoryObj<typeof meta>;

const body = 'You will not be able to open this account again. Cards linked to it will stop working today.';

const content = (opts: { description?: boolean; hideCloseButton?: boolean; footer?: boolean; extra?: boolean } = {}) => {
  const { description = true, hideCloseButton, footer = true, extra } = opts;
  return (
    <>
      <ModalHeader description={description ? 'The balance will be moved to your main account.' : undefined} hideCloseButton={hideCloseButton}>
        Close the account?
      </ModalHeader>
      <ModalBody>{body}</ModalBody>
      {footer && (
        <ModalFooter extra={extra ? <Button slot="close" variant="ghost">Learn more</Button> : undefined}>
          <Button slot="close" variant="secondary">Cancel</Button>
          <Button slot="close" variant="danger">Close account</Button>
        </ModalFooter>
      )}
    </>
  );
};

export const Playground: Story = {
  render: (args) => (
    <ModalTrigger>
      <Button>Open modal</Button>
      <Modal {...args}>{content({ extra: true })}</Modal>
    </ModalTrigger>
  ),
};

const open = (size: ModalSize, opts?: Parameters<typeof content>[0]): Story => ({
  render: (args) => (
    <ModalTrigger defaultOpen>
      <Button>Open modal</Button>
      <Modal {...args} size={size}>{content(opts)}</Modal>
    </ModalTrigger>
  ),
});

export const Small: Story = open('sm');
export const Medium: Story = open('md');
export const Large: Story = open('lg');
export const WithExtraAction: Story = open('md', { extra: true });
export const WithoutDescription: Story = open('md', { description: false });
export const WithoutCloseButton: Story = open('md', { hideCloseButton: true });
export const WithoutFooter: Story = open('md', { footer: false });
