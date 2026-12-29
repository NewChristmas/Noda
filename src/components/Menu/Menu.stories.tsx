import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { opened } from '../../../.storybook/opened';
import type { Selection } from 'react-aria-components';
import { Copy, Eye, Trash, Link } from 'lucevias';
import { Button } from '../Button/Button';
import {
  Menu,
  MenuItem,
  MenuPopover,
  MenuSection,
  MenuSeparator,
  MenuSubmenu,
  MenuTrigger,
  type MenuProps,
} from './Menu';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';

const meta = {
  title: 'Overlays/Menu',
  component: Menu,
  args: { size: 'md', selectionMode: 'none', 'aria-label': 'Card actions' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-360 items-start justify-center p-32">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
} satisfies Meta<typeof Menu>;
export default meta;
type Story = StoryObj<typeof meta>;

const actions = (
  <>
    <MenuItem startContent={<Copy />} shortcut="⌘C" description="Copies the full card number">
      Copy number
    </MenuItem>
    <MenuItem startContent={<Eye />}>Show details</MenuItem>
    <MenuItem isDisabled>Set limit</MenuItem>
    <MenuSeparator />
    <MenuItem color="danger" startContent={<Trash />}>
      Block card
    </MenuItem>
  </>
);

export const Playground: Story = {
  render: (args) => (
    <MenuTrigger>
      <Button variant="secondary">Card</Button>
      <MenuPopover placement="bottom start">
        <Menu {...args}>{actions}</Menu>
      </MenuPopover>
    </MenuTrigger>
  ),
};

/** Open on render, for docs and visual tests. */
const open = (render: (args: MenuProps<object>) => React.ReactNode, popoverProps = {}): Story => ({
  render: (args) => (
    <MenuTrigger defaultOpen>
      <Button variant="secondary">Card •• 4821</Button>
      <MenuPopover placement="bottom start" {...popoverProps}>
        {render(args)}
      </MenuPopover>
    </MenuTrigger>
  ),
});

export const Actions: Story = open((args) => <Menu {...args}>{actions}</Menu>);
export const Small: Story = open((args) => (
  <Menu {...args} size="sm">
    {actions}
  </Menu>
));

export const Sections: Story = open((args) => (
  <Menu {...args}>
    <MenuSection title="Card">
      <MenuItem shortcut="⌘C">Copy number</MenuItem>
      <MenuItem>Show details</MenuItem>
    </MenuSection>
    <MenuSeparator />
    <MenuSection title="Danger zone">
      <MenuItem color="danger">Block card</MenuItem>
    </MenuSection>
  </Menu>
));

const accounts = ['All accounts', 'Current account', 'Savings'];

export const SingleSelect: Story = open((args) => (
  <Menu {...args} selectionMode="single" defaultSelectedKeys={['Current account']} aria-label="Account">
    {accounts.map((a) => (
      <MenuItem key={a} id={a}>
        {a}
      </MenuItem>
    ))}
  </Menu>
));

export const MultipleSelect: Story = open((args) => (
  <Menu {...args} selectionMode="multiple" defaultSelectedKeys={['Savings']} aria-label="Accounts">
    {accounts.map((a) => (
      <MenuItem key={a} id={a}>
        {a}
      </MenuItem>
    ))}
  </Menu>
));

export const Submenu: Story = open((args) => (
  <Menu {...args}>
    <MenuItem>Copy number</MenuItem>
    <MenuSubmenu label="Share">
      <MenuItem startContent={<Link />}>Copy link</MenuItem>
      <MenuItem>Email</MenuItem>
    </MenuSubmenu>
  </Menu>
));

/** Controlled selection. */
export const Controlled: Story = {
  render: (args) => {
    const [keys, setKeys] = useState<Selection>(new Set(['Savings']));
    return (
      <MenuTrigger>
        <Button variant="secondary">Accounts</Button>
        <MenuPopover placement="bottom start">
          <Menu
            {...args}
            selectionMode="multiple"
            selectedKeys={keys}
            onSelectionChange={setKeys}
            aria-label="Accounts"
          >
            {accounts.map((a) => (
              <MenuItem key={a} id={a}>
                {a}
              </MenuItem>
            ))}
          </Menu>
        </MenuPopover>
      </MenuTrigger>
    );
  },
};

export const MenuInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  args: { onAction: fn() },
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Card' });
    await userEvent.click(trigger);
    const menu = await screen.findByRole('menu');
    await expect(within(menu).getByRole('menuitem', { name: /Set limit/ })).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(within(menu).getByRole('menuitem', { name: /Show details/ }));
    await expect(args.onAction).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    // Keyboard: open with Enter, move with arrows, Escape closes.
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await screen.findByRole('menu');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  },
};

/** Test-only: ends with the submenu open, for the axe check. */
export const SubmenuOpenInteraction: Story = {
  ...Submenu,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Share' }));
    await expect(within(await opened('menu', 'Share')).getByRole('menuitem', { name: 'Email' })).toBeVisible();
  },
};
