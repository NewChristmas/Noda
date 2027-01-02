import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell, House, MagnifyingGlass } from 'lucevias';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { NavItem, Sidebar } from '../Sidebar/Sidebar';
import { AppLayout, AppLayoutHeader } from './AppLayout';

const meta = { title: 'Layout/App Layout', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const sidebar = (
  <Sidebar logo="P" brand={long.word}>
    <NavItem label={long.label} icon={<House />} href="#home" />
    <NavItem label={long.word + long.word} icon={<Bell />} badge={12345} href="#notifications" />
  </Sidebar>
);

const header = (
  <AppLayoutHeader
    actions={
      <>
        <IconButton variant="ghost" size="sm" icon={<MagnifyingGlass />} aria-label="Search" />
        <IconButton variant="ghost" size="sm" icon={<Bell />} aria-label="Notifications" />
        <Avatar name="Aleksey Kolesnikov" size={32} />
      </>
    }
  >
    {long.text}
  </AppLayoutHeader>
);

const toolbar = (
  <>
    <Button size="sm">Create a payment</Button>
    <Button size="sm" variant="secondary">
      Export statement
    </Button>
    <Button size="sm" variant="secondary">
      Share
    </Button>
  </>
);

export const EdgeCases: Story = {
  render: () => (
    <Edge>
      <div className="h-400 border border-secondary">
        <AppLayout
          sidebarCollapsible="mobile"
          sidebar={sidebar}
          navbar={header}
          toolbar={toolbar}
          footer={`${long.word}${long.word} ${long.text}`}
        >
          <p className="text-p2">
            {long.word + long.word} {long.text}
          </p>
        </AppLayout>
      </div>
    </Edge>
  ),
};

export const EmptyEdgeCases: Story = {
  render: () => (
    <Edge>
      <div className="h-120 border border-secondary">
        <AppLayout />
      </div>
    </Edge>
  ),
};

/** A tablet: the sidebar, the page and the details panel side by side. */
export const WideEdgeCases: Story = {
  render: () => (
    <Edge width={1100}>
      <div className="h-400 border border-secondary">
        <AppLayout
          sidebar={sidebar}
          navbar={header}
          toolbar={toolbar}
          footer={long.text}
          aside={`${long.word}${long.word} ${long.text}`}
          asideTitle={`${long.word} ${long.label}`}
          asideFooter={<Button>{long.label}</Button>}
          defaultAsideOpen
        >
          <p className="text-p2">{long.text}</p>
        </AppLayout>
      </div>
    </Edge>
  ),
};
