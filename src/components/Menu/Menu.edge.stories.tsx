import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, long } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { Menu, MenuItem, MenuPopover, MenuTrigger } from './Menu';

const meta = { title: 'Overlays/Menu', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <MenuTrigger defaultOpen>
        <Button variant="secondary">Actions</Button>
        <MenuPopover>
          <Menu aria-label="Actions">
            {Array.from({ length: 30 }, (_, i) => (
              <MenuItem key={i} id={String(i)} description={i === 0 ? long.text : undefined} shortcut="⌘C">
                {i === 1 ? long.label : `Action ${i + 1}`}
              </MenuItem>
            ))}
          </Menu>
        </MenuPopover>
      </MenuTrigger>
    </Edge>
  ),
};
