import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowsLeftRight, Bell, ChartLine, CreditCard, Gear, House, Question } from 'lucevias';
import { NavItem, Sidebar, SidebarGroup, SidebarProfile } from './Sidebar';
import { expect, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Navigation/Sidebar',
  component: Sidebar,
  args: { isCollapsed: false, 'aria-label': 'Main' },
  argTypes: { isCollapsed: { control: 'boolean' } },
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 640 } } },
} satisfies Meta<typeof Sidebar>;
export default meta;
type Story = StoryObj<typeof meta>;

const Demo = ({ isCollapsed: initial = false }: { isCollapsed?: boolean }) => {
  const [collapsed, setCollapsed] = useState(initial);
  return (
    <div className="flex h-640">
      <Sidebar
        isCollapsed={collapsed}
        onCollapsedChange={setCollapsed}
        logo="P"
        brand="Perfect Bank"
        footer={
          <>
            <NavItem label="Settings" icon={<Gear />} href="#settings" />
            <NavItem label="Help" icon={<Question />} href="#help" />
          </>
        }
        profile={<SidebarProfile name="Aleksey Kolesnikov" email="aleksey@example.com" />}
      >
        <NavItem label="Home" icon={<House />} href="#home" />
        <NavItem label="Cards" icon={<CreditCard />} href="#cards" />
        <SidebarGroup label="Payments" icon={<ArrowsLeftRight />} isSelected>
          <NavItem level={2} label="Transfers" href="#transfers" isSelected />
          <NavItem level={2} label="Bills" href="#bills" />
          <NavItem level={2} label="Templates" href="#templates" />
        </SidebarGroup>
        <NavItem label="Analytics" icon={<ChartLine />} href="#analytics" />
        <NavItem label="Notifications" icon={<Bell />} badge={3} href="#notifications" />
      </Sidebar>
      <main className="flex-1 p-24 text-p2 text-secondary">
        Three payments are due this week: rent, internet and the gym. Collapse the sidebar with the button in its header
        to give them more room.
      </main>
    </div>
  );
};

export const Playground: Story = {
  render: (args) => <Demo key={String(args.isCollapsed)} isCollapsed={args.isCollapsed} />,
};
/** Compact, fully visible version for the docs Hero. */
export const Preview: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 400 } } },
  render: () => (
    <div className="flex h-400">
      <Sidebar
        logo="P"
        brand="Perfect Bank"
        profile={<SidebarProfile name="Aleksey Kolesnikov" email="aleksey@example.com" />}
      >
        <NavItem label="Home" icon={<House />} href="#home" />
        <NavItem label="Cards" icon={<CreditCard />} href="#cards" />
        <SidebarGroup label="Payments" icon={<ArrowsLeftRight />} isSelected>
          <NavItem level={2} label="Transfers" href="#transfers" isSelected />
        </SidebarGroup>
        <NavItem label="Notifications" icon={<Bell />} badge={3} href="#notifications" />
      </Sidebar>
    </div>
  ),
};
export const Expanded: Story = { render: () => <Demo /> };
export const Collapsed: Story = { render: () => <Demo isCollapsed /> };

export const Disabled: Story = {
  render: () => (
    <div className="flex h-320">
      <Sidebar logo="P" brand="Perfect Bank">
        <NavItem label="Home" icon={<House />} href="#home" isSelected />
        <NavItem label="Cards" icon={<CreditCard />} href="#cards" />
        <NavItem label="Analytics" icon={<ChartLine />} href="#analytics" isDisabled />
      </Sidebar>
    </div>
  ),
};

export const SidebarInteraction: Story = {
  render: () => <Demo />,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('link', { name: /Transfers/ })).toHaveAttribute('aria-current', 'page');
    const collapse = c.getByRole('button', { name: 'Collapse sidebar' });
    await expect(collapse).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(collapse);
    const expand = c.getByRole('button', { name: 'Expand sidebar' });
    await expect(expand).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(expand);
    await expect(c.getByRole('button', { name: 'Collapse sidebar' })).toBeInTheDocument();
  },
};
