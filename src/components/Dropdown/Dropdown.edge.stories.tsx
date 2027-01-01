import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { MenuItem, MenuSection, MenuSubmenu } from '../Menu/Menu';
import { Dropdown } from './Dropdown';

const meta = { title: 'Overlays/Dropdown', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <Dropdown defaultOpen placement="bottom-end">
        <Dropdown.Trigger>
          <Button variant="secondary">{long.label}</Button>
        </Dropdown.Trigger>
        <Dropdown.Menu aria-label="Actions" selectionMode="multiple" defaultSelectedKeys={['0']}>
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
        </Dropdown.Menu>
      </Dropdown>
    </Edge>
  ),
  play: async () => {
    await popupFits('menu');
  },
};
