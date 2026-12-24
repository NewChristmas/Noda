import type { Meta, StoryObj } from '@storybook/react-vite';
import { CaretDown, Copy, Eye, Trash, DotsThree } from 'lucevias';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { MenuItem, MenuSeparator } from '../Menu/Menu';
import { Dropdown, type DropdownPlacement } from './Dropdown';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

const meta = {
  title: 'Overlays/Dropdown',
  component: Dropdown,
  args: { placement: 'bottom-start', children: null },
  argTypes: {
    placement: { control: 'inline-radio', options: ['bottom-start', 'bottom-end', 'top-start', 'top-end'] },
    isOpen: { control: 'boolean' },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-320 items-center justify-center p-64">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
} satisfies Meta<typeof Dropdown>;
export default meta;
type Story = StoryObj<typeof meta>;

const menu = (
  <Dropdown.Menu aria-label="Card actions">
    <MenuItem startContent={<Copy />} shortcut="⌘C">
      Copy number
    </MenuItem>
    <MenuItem startContent={<Eye />}>Show details</MenuItem>
    <MenuItem isDisabled>Set limit</MenuItem>
    <MenuSeparator />
    <MenuItem color="danger" startContent={<Trash />}>
      Block card
    </MenuItem>
  </Dropdown.Menu>
);

export const Playground: Story = {
  render: (args) => (
    <Dropdown {...args}>
      <Dropdown.Trigger>
        <Button variant="secondary">
          Card <CaretDown aria-hidden className="caret-turn" />
        </Button>
      </Dropdown.Trigger>
      {menu}
    </Dropdown>
  ),
};

const open = (placement: DropdownPlacement): Story => ({
  render: (args) => (
    <Dropdown {...args} placement={placement} defaultOpen>
      <Dropdown.Trigger>
        <Button variant="secondary">
          Card <CaretDown aria-hidden className="caret-turn" />
        </Button>
      </Dropdown.Trigger>
      {menu}
    </Dropdown>
  ),
});

export const BottomStart: Story = open('bottom-start');
export const BottomEnd: Story = open('bottom-end');
export const TopStart: Story = open('top-start');
export const TopEnd: Story = open('top-end');

export const IconButtonTrigger: Story = {
  render: (args) => (
    <Dropdown {...args} defaultOpen>
      <Dropdown.Trigger>
        <IconButton aria-label="More actions" variant="ghost" icon={<DotsThree />} />
      </Dropdown.Trigger>
      {menu}
    </Dropdown>
  ),
};

export const DropdownInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /Card/ }));
    const menu = await screen.findByRole('menu');
    await userEvent.click(within(menu).getByRole('menuitem', { name: /Copy number/ }));
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  },
};
