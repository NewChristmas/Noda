import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button';
import {
  Drawer,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  DrawerTrigger,
  type DrawerPlacement,
  type DrawerSize,
} from './Drawer';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

const meta = {
  title: 'Overlays/Drawer',
  component: Drawer,
  args: { placement: 'right', size: 'md' },
  argTypes: {
    placement: { control: 'inline-radio', options: ['right', 'left'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    isDismissable: { control: 'boolean' },
    isKeyboardDismissDisabled: { control: 'boolean' },
  },
  parameters: { docs: { story: { inline: false, iframeHeight: 520 } } },
} satisfies Meta<typeof Drawer>;
export default meta;
type Story = StoryObj<typeof meta>;

const rows = [
  ['Merchant', 'Coffee Lab'],
  ['Amount', '−$4.50'],
  ['Card', '•• 4821'],
  ['Date', '14 March 2026, 09:12'],
  ['Category', 'Cafes and restaurants'],
];

const content = (footer = true) => (
  <>
    <DrawerHeader>Payment details</DrawerHeader>
    <DrawerBody>
      <dl className="flex flex-col gap-12">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-16">
            <dt>{k}</dt>
            <dd className="text-primary">{v}</dd>
          </div>
        ))}
      </dl>
    </DrawerBody>
    {footer && (
      <DrawerFooter>
        <Button slot="close" variant="secondary">
          Dispute
        </Button>
        <Button slot="close">Repeat payment</Button>
      </DrawerFooter>
    )}
  </>
);

export const Playground: Story = {
  render: (args) => (
    <DrawerTrigger>
      <Button>Card settings</Button>
      <Drawer {...args}>{content()}</Drawer>
    </DrawerTrigger>
  ),
};

const open = (placement: DrawerPlacement, size: DrawerSize = 'md', footer = true): Story => ({
  render: (args) => (
    <DrawerTrigger defaultOpen>
      <Button>Card settings</Button>
      <Drawer {...args} placement={placement} size={size}>
        {content(footer)}
      </Drawer>
    </DrawerTrigger>
  ),
});

export const Right: Story = open('right');
export const Left: Story = open('left');
export const Small: Story = open('right', 'sm');
export const Large: Story = open('right', 'lg');
export const WithoutFooter: Story = open('right', 'md', false);

export const DrawerInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Card settings' });
    await userEvent.click(trigger);
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Dispute' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await userEvent.click(trigger);
    await screen.findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};
