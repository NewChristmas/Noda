import type { Meta, StoryObj } from '@storybook/react-vite';
import { opened } from '../../../.storybook/opened';
import { ArrowsLeftRight, Bell, ChartLine, CreditCard, Gear, House, MagnifyingGlass, Question } from 'lucevias';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { Avatar } from '../Avatar/Avatar';
import { Breadcrumbs } from '../Breadcrumbs/Breadcrumbs';
import { BottomActionBar } from '../BottomActionBar/BottomActionBar';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { NavItem, Sidebar, SidebarGroup, SidebarProfile } from '../Sidebar/Sidebar';
import { Surface } from '../Surface/Surface';
import { TabBar, TabBarItem } from '../TabBar/TabBar';
import { ToastRegion, toastQueue } from '../Toast/Toast';
import { AppLayout, AppLayoutHeader } from './AppLayout';

const sidebar = (
  <Sidebar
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
);

const header = (
  <AppLayoutHeader
    actions={
      <>
        <IconButton variant="ghost" size="sm" icon={<MagnifyingGlass />} aria-label="Search" />
        <IconButton variant="ghost" size="sm" icon={<Bell />} aria-label="Notifications" />
        <Avatar name="Aleksey K" size={32} color="purple" />
      </>
    }
  >
    <Breadcrumbs size="sm">
      <Breadcrumbs.Item href="#home">Home</Breadcrumbs.Item>
      <Breadcrumbs.Item href="#accounts">Accounts</Breadcrumbs.Item>
      <Breadcrumbs.Item>Current account</Breadcrumbs.Item>
    </Breadcrumbs>
  </AppLayoutHeader>
);

const page = (
  <>
    <h1 className="font-heading text-h4 text-primary">Overview</h1>
    <p className="mt-4 text-p2 text-secondary">Plays, subscribers and episodes this month.</p>
    <div className="mt-24 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-16">
      {[
        ['Monthly plays', '128 450'],
        ['Active subscribers', '9 312'],
        ['Episodes published', '214'],
      ].map(([l, v]) => (
        <Surface key={l} className="rounded-16">
          <div className="text-c1 text-secondary">{l}</div>
          <div className="font-heading text-h4">{v}</div>
        </Surface>
      ))}
    </div>
    <div className="mt-24 h-320 rounded-16 bg-secondary" />
  </>
);

const details = (
  <dl className="grid grid-cols-2 gap-y-8 text-p3">
    {[
      ['Assignee', 'Aleksey Kolesnikov'],
      ['Team', 'Developers'],
      ['Priority', 'Normal'],
      ['Status', 'Open'],
      ['Created', 'Mar 12, 2026'],
    ].map(([k, v]) => (
      <div key={k} className="col-span-2 flex justify-between">
        <dt className="text-secondary">{k}</dt>
        <dd className="font-medium">{v}</dd>
      </div>
    ))}
  </dl>
);

const meta = {
  title: 'Layout/App Layout',
  component: AppLayout,
  args: {
    sidebarVariant: 'sidebar',
    sidebarCollapsible: 'expanded',
    collapseTo: 'icon',
    sidebar,
    navbar: header,
    children: page,
  },
  argTypes: {
    sidebarVariant: { control: 'inline-radio', options: ['sidebar', 'inset', 'floating'] },
    sidebarCollapsible: { control: 'inline-radio', options: ['expanded', 'icon', 'offcanvas', 'mobile'] },
    collapseTo: { control: 'inline-radio', options: ['icon', 'offcanvas'] },
    asideOpen: { control: 'boolean' },
    toolbar: { control: false },
    footer: { control: false },
    bottomNav: { control: false },
    aside: { control: false },
    sidebar: { control: false },
    navbar: { control: false },
  },
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 640 } } },
  decorators: [
    (Story) => (
      <div className="h-screen min-h-480">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AppLayout>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Docs preview: a short page, so the layout fits the frame without scrolling. */
export const Preview: Story = {
  args: {
    children: (
      <>
        <h1 className="font-heading text-h4 text-primary">Overview</h1>
        <p className="mt-4 text-p2 text-secondary">Plays, subscribers and episodes this month.</p>
        <Surface className="mt-16 rounded-16">
          <div className="text-c1 text-secondary">Monthly plays</div>
          <div className="font-heading text-h4">128 450</div>
        </Surface>
      </>
    ),
  },
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
};
export const Sidebar_: Story = { name: 'Sidebar', args: { sidebarVariant: 'sidebar' } };
export const Inset: Story = { args: { sidebarVariant: 'inset' } };
export const Floating: Story = { args: { sidebarVariant: 'floating' } };
export const IconRail: Story = { args: { sidebarCollapsible: 'icon' } };
export const Offcanvas: Story = { args: { sidebarCollapsible: 'offcanvas' } };
export const Mobile: Story = {
  args: { sidebarCollapsible: 'mobile' },
  parameters: { layout: 'fullscreen', viewport: { defaultViewport: 'mobile1' } },
};

const tabBar = (
  <TabBar>
    <TabBarItem icon={<House />} href="#home" isSelected>
      Home
    </TabBarItem>
    <TabBarItem icon={<CreditCard />} href="#cards">
      Cards
    </TabBarItem>
    <TabBarItem icon={<ArrowsLeftRight />} href="#payments">
      Payments
    </TabBarItem>
    <TabBarItem icon={<ChartLine />} href="#analytics">
      Analytics
    </TabBarItem>
  </TabBar>
);

/** `bottomNav`: on a phone the Tab Bar floats over the page. On a wide screen only the sidebar shows. */
export const BottomNav: Story = { ...Mobile, args: { sidebarCollapsible: 'mobile', bottomNav: tabBar } };

const transfer = (
  <>
    <h1 className="font-heading text-h4 text-primary">Transfer</h1>
    <p className="mt-4 text-p2 text-secondary">Check the details before you send the money.</p>
    <BottomActionBar>
      <Button size="lg">Send</Button>
    </BottomActionBar>
  </>
);

/** A Bottom Action Bar at the end of the page sits above the Tab Bar. */
export const BottomNavWithAction: Story = { ...BottomNav, args: { ...BottomNav.args, children: transfer } };

const boxOf = (el: Element | null) => (el as Element).getBoundingClientRect();

/** Test-only: the end of the page scrolls clear of the Tab Bar. */
export const BottomNavInteraction: Story = {
  ...BottomNav,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    const scroller = canvas.getByLabelText('Page content');
    const last = scroller.querySelector('.h-320');
    await waitFor(() => {
      scroller.scrollTop = scroller.scrollHeight;
      expect(boxOf(last).bottom).toBeLessThanOrEqual(boxOf(canvasElement.querySelector('nav ul')).top);
    });
  },
};

/** Test-only: the action and a toast stay above the Tab Bar, and the bar reaches both edges of the screen. */
export const BottomNavActionInteraction: Story = {
  ...BottomNavWithAction,
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <>
      <AppLayout {...args} />
      <ToastRegion />
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    const key = toastQueue.add({ title: 'Template saved' });
    try {
      const send = canvas.getByRole('button', { name: 'Send' });
      const tabs = canvasElement.querySelector('nav ul');
      const bar = canvasElement.querySelector('[data-bottom-action-bar]');
      const toast = (await screen.findByText('Template saved')).closest('[role="alertdialog"]');
      await waitFor(() => {
        expect(boxOf(send).bottom).toBeLessThanOrEqual(boxOf(tabs).top);
        expect(boxOf(toast).bottom).toBeLessThanOrEqual(boxOf(send).top);
      });
      const page = boxOf(canvas.getByRole('main'));
      await expect(Math.abs(boxOf(bar).left - page.left)).toBeLessThan(1);
      await expect(Math.abs(boxOf(bar).right - page.right)).toBeLessThan(1);
      await expect(Math.abs(boxOf(bar).bottom - page.bottom)).toBeLessThan(1);
    } finally {
      toastQueue.close(key);
    }
  },
};

/** Test-only: a wide layout keeps the sidebar and leaves the Tab Bar out. */
export const BottomNavWideInteraction: Story = {
  args: { bottomNav: tabBar, footer: 'Last synced 2 minutes ago' },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const wide = matchMedia('(min-width: 768px)').matches;
    await expect(canvas.queryByRole('navigation', { name: 'Sections' }) === null).toBe(wide);
  },
};

export const WithAsideToolbarFooter: Story = {
  args: {
    sidebarVariant: 'inset',
    asideOpen: true,
    aside: details,
    asideFooter: (
      <>
        <Button>Close conversation</Button>
        <Button variant="secondary">Snooze</Button>
      </>
    ),
    toolbar: (
      <>
        <Button variant="secondary" size="sm">
          All
        </Button>
        <Button variant="ghost" size="sm">
          Active
        </Button>
        <Button variant="ghost" size="sm">
          Archived
        </Button>
      </>
    ),
    footer: 'Last synced 2 minutes ago · v2.4.0',
  },
};

/** Test-only: ends with the sidebar of a phone open, for the axe check. */
export const MenuOpenInteraction: Story = {
  ...Mobile,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open menu' }));
    const menu = within(await opened('dialog', 'Main menu'));
    // Safari on a busy machine can still be at the first, transparent frame of the drawer.
    await waitFor(() => expect(menu.getByRole('navigation')).toBeVisible());
  },
};
