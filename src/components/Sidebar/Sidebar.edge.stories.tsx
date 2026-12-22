import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Bell, House } from 'lucevias';
import { NavItem, Sidebar, SidebarGroup, SidebarProfile } from './Sidebar';

const meta = { title: 'Navigation/Sidebar', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <div className="flex h-480">
        <Sidebar
          aria-label="Main"
          logo="P"
          brand={long.label}
          profile={<SidebarProfile name={long.label} email={`${long.word}@example.com`} />}
        >
          <NavItem label={long.label} icon={<House />} href="#a" isSelected />
          <NavItem label={long.word} icon={<Bell />} badge={99999} href="#b" />
          <SidebarGroup label={long.label} icon={<Bell />} defaultExpanded>
            <NavItem level={2} label={long.text} href="#c" />
          </SidebarGroup>
        </Sidebar>
      </div>
    </Edge>
  ),
};
