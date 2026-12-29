import type { Meta, StoryObj } from '@storybook/react-vite';
import { CreditCard, House } from 'lucevias';
import { Button } from '../Button/Button';
import { TabBar, TabBarItem } from '../TabBar/TabBar';
import { Modal, ModalBody, ModalFooter, ModalHeader, ModalTrigger, type ModalSize } from './Modal';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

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

const content = (
  opts: { description?: boolean; hideCloseButton?: boolean; footer?: boolean; extra?: boolean } = {},
) => {
  const { description = true, hideCloseButton, footer = true, extra } = opts;
  return (
    <>
      <ModalHeader
        description={description ? 'The balance will be moved to your main account.' : undefined}
        hideCloseButton={hideCloseButton}
      >
        Close the account?
      </ModalHeader>
      <ModalBody>{body}</ModalBody>
      {footer && (
        <ModalFooter
          extra={
            extra ? (
              <Button slot="close" variant="ghost">
                Learn more
              </Button>
            ) : undefined
          }
        >
          <Button slot="close" variant="secondary">
            Cancel
          </Button>
          <Button slot="close" variant="danger">
            Close account
          </Button>
        </ModalFooter>
      )}
    </>
  );
};

export const Playground: Story = {
  render: (args) => (
    <ModalTrigger>
      <Button>Close account</Button>
      <Modal {...args}>{content({ extra: true })}</Modal>
    </ModalTrigger>
  ),
};

const open = (size: ModalSize, opts?: Parameters<typeof content>[0]): Story => ({
  render: (args) => (
    <ModalTrigger defaultOpen>
      <Button>Close account</Button>
      <Modal {...args} size={size}>
        {content(opts)}
      </Modal>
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

export const ModalInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Close account' });
    await userEvent.click(trigger);
    const dialog = await screen.findByRole('dialog');
    await expect(dialog).toHaveTextContent('Close the account?');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    // Escape and the close button also close it; focus returns to the trigger.
    await userEvent.click(trigger);
    await screen.findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    // Focus comes back after the exit animation; under load that can take a few frames.
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.click(trigger);
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};

/** The scrim covers the parts of the page that lift themselves, such as a sticky Tab Bar. */
export const AboveStickyBarsInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div>
      <ModalTrigger>
        <Button>Close account</Button>
        <Modal>
          <ModalHeader>Close the account?</ModalHeader>
        </Modal>
      </ModalTrigger>
      <TabBar>
        <TabBarItem href="#1" icon={<House />} isSelected>
          Home
        </TabBarItem>
        <TabBarItem href="#2" icon={<CreditCard />}>
          Cards
        </TabBarItem>
      </TabBar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = canvas.getByRole('navigation');
    await userEvent.click(canvas.getByRole('button', { name: 'Close account' }));
    await screen.findByRole('dialog');
    const { left, top, width, height } = bar.getBoundingClientRect();
    // `inert` hides the bar from hit testing, so compare the layers themselves.
    bar.closest('[inert]')?.removeAttribute('inert');
    await expect(bar.contains(document.elementFromPoint(left + width / 2, top + height / 2))).toBe(false);
  },
};
