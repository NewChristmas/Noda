import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Bell, ChartLine, CreditCard, DotsThree, House, List, ArrowsLeftRight } from 'lucevias';
import { Avatar } from '../Avatar/Avatar';
import { Drawer, DrawerBody, DrawerHeader, DrawerTrigger } from '../Drawer/Drawer';
import { IconButton } from '../IconButton/IconButton';
import { Link } from '../Link/Link';
import { SearchField } from '../SearchField/SearchField';
import { Navbar, NavbarBrand, NavbarLink, TabBarItem } from './Navbar';

const meta = {
  title: 'Navigation/Navbar',
  component: Navbar,
  args: { variant: 'desktop' },
  argTypes: { variant: { control: 'inline-radio', options: ['desktop', 'mobile', 'tab-bar'] } },
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 480 } } },
} satisfies Meta<typeof Navbar>;
export default meta;
type Story = StoryObj<typeof meta>;

const bell = (
  <span className="relative">
    <IconButton variant="ghost" size="sm" icon={<Bell />} aria-label="Notifications, 3 new" />
    <span aria-hidden className="absolute top-4 right-4 size-8 rounded-full bg-status-danger" />
  </span>
);

const actions = (
  <>
    <SearchField size="sm" placeholder="Search transactions" aria-label="Search transactions" className="w-240" />
    {bell}
    <Avatar name="Anna Kuznetsova" size={32} color="blue" />
  </>
);

const links = (
  <>
    <NavbarLink href="#home">Home</NavbarLink>
    <NavbarLink href="#cards">Cards</NavbarLink>
    <NavbarLink href="#payments" isActive>Payments</NavbarLink>
    <NavbarLink href="#analytics">Analytics</NavbarLink>
  </>
);

/** Page content so the sticky behaviour can be seen. */
const Page = ({ children, bottom }: { children: React.ReactNode; bottom?: React.ReactNode }) => (
  <div className="flex min-h-480 flex-col">
    {children}
    <main className="flex-1 space-y-16 p-24 text-p2 text-secondary">
      {Array.from({ length: 4 }, (_, i) => <p key={i}>Scroll the page: the navigation stays in place. Recent activity and payment details are listed here.</p>)}
    </main>
    {bottom}
  </div>
);

export const Playground: Story = {
  render: (args) => (
    <Page>
      <Navbar {...args} start={<NavbarBrand mark="P" href="#">Perfect Bank</NavbarBrand>} endContent={actions}>{links}</Navbar>
    </Page>
  ),
};

/** Compact, fully visible version for the docs Hero: the mobile bar over the tab bar. */
export const Preview: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 200 } } },
  render: () => (
    <div className="flex w-390 max-w-full flex-col gap-16 p-8">
      <div className="border border-secondary">
        <Navbar variant="mobile" start="Payments" menu={<IconButton variant="ghost" icon={<List />} aria-label="Menu" />} endContent={bell} />
      </div>
      <div className="border border-secondary">
        <Navbar variant="tab-bar">
          <TabBarItem href="#home" icon={<House />}>Home</TabBarItem>
          <TabBarItem href="#cards" icon={<CreditCard />}>Cards</TabBarItem>
          <TabBarItem href="#payments" icon={<ArrowsLeftRight />} isSelected>Payments</TabBarItem>
          <TabBarItem href="#more" icon={<DotsThree />}>More</TabBarItem>
        </Navbar>
      </div>
    </div>
  ),
};

export const Desktop: Story = { ...Playground, args: { variant: 'desktop' } };

export const Mobile: Story = {
  args: { variant: 'mobile' },
  parameters: { layout: 'padded', viewport: { defaultViewport: 'mobile1' } },
  render: (args) => (
    <div className="mx-auto w-390 border border-secondary">
      <Navbar
        {...args}
        start="Payments"
        menu={
          <DrawerTrigger>
            <IconButton variant="ghost" icon={<List />} aria-label="Menu" />
            <Drawer placement="left" size="sm" aria-label="Main menu">
              <DrawerHeader>Perfect Bank</DrawerHeader>
              <DrawerBody>
                <nav aria-label="Main">
                  <ul className="flex flex-col">
                    {['Home', 'Cards', 'Payments', 'Analytics'].map((l) => <li key={l}><Link href={`#${l}`} aria-current={l === 'Payments' ? 'page' : undefined} className="block py-8">{l}</Link></li>)}
                  </ul>
                </nav>
              </DrawerBody>
            </Drawer>
          </DrawerTrigger>
        }
        endContent={bell}
      />
    </div>
  ),
};

export const TabBar: Story = {
  args: { variant: 'tab-bar' },
  parameters: { layout: 'padded' },
  render: (args) => (
    <div className="mx-auto w-390 border border-secondary">
      <Navbar {...args}>
        <TabBarItem href="#home" icon={<House />}>Home</TabBarItem>
        <TabBarItem href="#cards" icon={<CreditCard />}>Cards</TabBarItem>
        <TabBarItem href="#payments" icon={<ArrowsLeftRight />} isSelected>Payments</TabBarItem>
        <TabBarItem href="#analytics" icon={<ChartLine />}>Analytics</TabBarItem>
        <TabBarItem href="#more" icon={<DotsThree />}>More</TabBarItem>
      </Navbar>
    </div>
  ),
};

/** `notification` on a Tab Bar Item: a number shows a count, `true` a dot. Screen readers hear “Payments 3 new”. */
export const TabBarNotifications: Story = {
  args: { variant: 'tab-bar' },
  parameters: { layout: 'padded' },
  render: (args) => (
    <div className="mx-auto w-390 border border-secondary">
      <Navbar {...args}>
        <TabBarItem href="#home" icon={<House />}>Home</TabBarItem>
        <TabBarItem href="#cards" icon={<CreditCard />} notification>Cards</TabBarItem>
        <TabBarItem href="#payments" icon={<ArrowsLeftRight />} isSelected notification={3}>Payments</TabBarItem>
        <TabBarItem href="#analytics" icon={<ChartLine />}>Analytics</TabBarItem>
        <TabBarItem href="#more" icon={<DotsThree />} notification={120}>More</TabBarItem>
      </Navbar>
    </div>
  ),
};

/** Test-only: the count reaches screen readers through the link name. */
export const TabBarNotificationsNames: Story = {
  ...TabBarNotifications,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Payments 3 new' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Cards new' })).toBeVisible();
    await expect(canvas.getByText('99+')).toBeVisible();
  },
};
