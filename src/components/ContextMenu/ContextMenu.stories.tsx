import type { Meta, StoryObj } from '@storybook/react-vite';
import { MenuItem, MenuSection, MenuSeparator, MenuSubmenu } from '../Menu/Menu';
import { ContextMenu } from './ContextMenu';

const meta = {
  title: 'Overlays/Context Menu',
  component: ContextMenu,
  args: { children: null },
  decorators: [(Story) => <div className="flex min-h-360 items-start justify-start p-32"><Story /></div>],
  parameters: { docs: { story: { inline: false, iframeHeight: 420 } } },
} satisfies Meta<typeof ContextMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

const area = 'flex h-160 w-320 items-center justify-center border border-dashed border-strong bg-secondary text-p2 text-secondary';

const items = (
  <>
    <MenuSection title="File">
      <MenuItem shortcut="⌘O">Open</MenuItem>
      <MenuSubmenu label="Share">
        <MenuItem>Copy link</MenuItem>
        <MenuItem>Email</MenuItem>
        <MenuItem>Messages</MenuItem>
      </MenuSubmenu>
      <MenuItem shortcut="F2">Rename</MenuItem>
    </MenuSection>
    <MenuSeparator />
    <MenuSection>
      <MenuItem color="danger" shortcut="⌫">Delete</MenuItem>
    </MenuSection>
  </>
);

export const Playground: Story = {
  render: () => (
    <ContextMenu>
      <ContextMenu.Trigger className={`${area} rounded-16`} aria-label="Report.pdf. Right click or press Shift+F10 for actions">
        Right click, long press or press Shift+F10
      </ContextMenu.Trigger>
      <ContextMenu.Menu aria-label="File actions">{items}</ContextMenu.Menu>
    </ContextMenu>
  ),
};

/** Open on render, for docs and visual tests. */
export const Open: Story = {
  render: () => (
    <ContextMenu defaultPoint={{ x: 140, y: 120 }}>
      <ContextMenu.Trigger className={`${area} rounded-16`} aria-label="Report.pdf">Report.pdf</ContextMenu.Trigger>
      <ContextMenu.Menu aria-label="File actions">{items}</ContextMenu.Menu>
    </ContextMenu>
  ),
};
