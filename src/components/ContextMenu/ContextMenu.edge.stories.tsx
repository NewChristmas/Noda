import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { MenuItem, MenuSection, MenuSubmenu } from '../Menu/Menu';
import { ContextMenu } from './ContextMenu';

const meta = { title: 'Overlays/Context Menu', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

/** Opened at the very edge of the screen, with more actions than fit. */
export const EdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <ContextMenu defaultPoint={{ x: 310, y: 300 }}>
        <ContextMenu.Trigger className="h-160 bg-secondary p-16 text-p2 text-secondary">Receipt</ContextMenu.Trigger>
        <ContextMenu.Menu>
          <MenuSection title={long.word + long.word}>
            <MenuItem shortcut="⌘⇧C" description={long.word + long.word}>
              {long.label}
            </MenuItem>
            <MenuSubmenu label={long.word}>
              <MenuItem>Email</MenuItem>
            </MenuSubmenu>
          </MenuSection>
          {Array.from({ length: 30 }, (_, i) => (
            <MenuItem key={i} id={String(i)}>{`Action ${i + 1}`}</MenuItem>
          ))}
        </ContextMenu.Menu>
      </ContextMenu>
    </Edge>
  ),
  play: async () => {
    await popupFits('menu');
  },
};
