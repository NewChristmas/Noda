import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { opened } from '../../../.storybook/opened';
import { ArrowUpRight, Bell, Clock, FileText, Gear, List, Plus, Question, Repeat, Snowflake } from 'lucevias';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Avatar } from '../Avatar/Avatar';
import { BalanceCard } from '../BalanceCard/BalanceCard';
import { Button } from '../Button/Button';
import { Drawer, DrawerBody, DrawerHeader, DrawerTrigger } from '../Drawer/Drawer';
import { Link } from '../Link/Link';
import { List as ItemList, ListItem } from '../ListItem/ListItem';
import { QuickAction, QuickActions } from '../QuickActions/QuickActions';
import { SearchField } from '../SearchField/SearchField';
import { Navbar, NavbarBackButton, NavbarBrand, NavbarButton, NavbarLink, NavbarMenu, NavbarProgress } from './Navbar';

const meta = {
  title: 'Navigation/Navbar',
  component: Navbar,
  args: { variant: 'desktop' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['desktop', 'mobile'] },
    align: { control: 'inline-radio', options: ['start', 'center'] },
    surface: { control: 'inline-radio', options: ['primary', 'secondary'] },
    buttons: { control: 'inline-radio', options: ['filled', 'plain'] },
  },
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 480 } } },
} satisfies Meta<typeof Navbar>;
export default meta;
type Story = StoryObj<typeof meta>;

const bell = <NavbarButton icon={<Bell aria-hidden />} dot aria-label="Notifications, 3 new" />;

const actions = (
  <>
    <SearchField size="md" placeholder="Search transactions" aria-label="Search transactions" className="w-240" />
    {bell}
    <Avatar name="Anna Kuznetsova" size={40} color="blue" />
  </>
);

const links = (
  <>
    <NavbarLink href="#home">Home</NavbarLink>
    <NavbarLink href="#cards">Cards</NavbarLink>
    <NavbarLink href="#payments" isActive>
      Payments
    </NavbarLink>
    <NavbarLink href="#analytics">Analytics</NavbarLink>
  </>
);

/** Page content so the sticky behaviour can be seen. */
const Page = ({ children, bottom }: { children: React.ReactNode; bottom?: React.ReactNode }) => (
  <div className="flex min-h-480 flex-col">
    {children}
    <main className="flex-1 space-y-16 p-24 text-p2 text-secondary">
      {Array.from({ length: 4 }, (_, i) => (
        <p key={i}>
          Scroll the page: the navigation stays in place. Recent activity and payment details are listed here.
        </p>
      ))}
    </main>
    {bottom}
  </div>
);

export const Playground: Story = {
  render: (args) => (
    <Page>
      <Navbar
        {...args}
        start={
          <NavbarBrand mark="P" href="#">
            Perfect Bank
          </NavbarBrand>
        }
        endContent={actions}
      >
        {links}
      </Navbar>
    </Page>
  ),
};

/** Compact, fully visible version for the docs Hero: the mobile top bar. */
export const Preview: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 120 } } },
  render: () => (
    <div className="flex w-390 max-w-full flex-col p-8">
      <div className="border border-secondary">
        <Navbar
          variant="mobile"
          start="Payments"
          menu={<NavbarButton icon={<List aria-hidden />} aria-label="Menu" />}
          endContent={bell}
        />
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
            <NavbarButton icon={<List aria-hidden />} aria-label="Menu" />
            <Drawer placement="left" size="sm" aria-label="Main menu">
              <DrawerHeader>Perfect Bank</DrawerHeader>
              <DrawerBody>
                <nav aria-label="Main">
                  <ul className="flex flex-col">
                    {['Home', 'Cards', 'Payments', 'Analytics'].map((l) => (
                      <li key={l}>
                        <Link
                          href={`#${l}`}
                          aria-current={l === 'Payments' ? 'page' : undefined}
                          className="block py-8"
                        >
                          {l}
                        </Link>
                      </li>
                    ))}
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

const rows = [
  ['Groceries', 'Today, 14:20', '−$42.80'],
  ['Taxi', 'Today, 9:05', '−$11.40'],
  ['Coffee shop', 'Yesterday, 8:47', '−$4.50'],
  ['From Anna', 'Yesterday, 19:12', '+$120.00'],
  ['Subscription', 'December 21', '−$9.99'],
  ['Groceries', 'December 20', '−$63.15'],
  ['Taxi', 'December 19', '−$8.20'],
  ['Coffee shop', 'December 19', '−$5.10'],
];

const Payments = ({ variant }: { variant?: 'plain' | 'inset' }) => (
  <ItemList header="Payments" variant={variant}>
    {rows.map(([title, description, amount]) => (
      <ListItem key={title + description} title={title} description={description} endContent={amount} />
    ))}
  </ItemList>
);

/** A phone screen that scrolls on its own. */
const Screen = ({ tinted, children }: { tinted?: boolean; children: React.ReactNode }) => (
  <section
    aria-label="Screen"
    tabIndex={0}
    className={`mx-auto h-560 w-390 max-w-full overflow-y-auto rounded-24 border border-secondary ${tinted ? 'bg-secondary' : 'bg-primary'}`}
  >
    {children}
  </section>
);
const phone = { layout: 'padded', docs: { story: { inline: false, iframeHeight: 600 } } };

/** Links in the middle, a section with a panel, and the main button at the end. */
export const Centered: Story = {
  args: { align: 'center' },
  render: (args) => (
    <Page>
      <Navbar
        {...args}
        start={
          <NavbarBrand mark="P" href="#">
            Perfect Bank
          </NavbarBrand>
        }
        endContent={
          <>
            {bell}
            <Button>Send</Button>
          </>
        }
      >
        <NavbarLink href="#home">Home</NavbarLink>
        <NavbarLink href="#cards" isActive>
          Cards
        </NavbarLink>
        <NavbarMenu title="Payments">
          <ItemList aria-label="Payments">
            <ListItem
              href="#transfers"
              title="Transfers"
              description="By phone number or card"
              startContent={<ArrowUpRight aria-hidden className="size-20" />}
            />
            <ListItem
              href="#exchange"
              title="Exchange"
              description="At the current rate"
              startContent={<Repeat aria-hidden className="size-20" />}
            />
          </ItemList>
        </NavbarMenu>
      </Navbar>
    </Page>
  ),
};

function AccountScreen(props: React.ComponentProps<typeof Navbar>) {
  const balance = useRef<HTMLDivElement>(null);
  return (
    <Screen tinted>
      <Navbar
        {...props}
        variant="mobile"
        surface="secondary"
        menu={<NavbarBackButton aria-label="Back" />}
        endContent={bell}
        summaryOf={balance}
        summary={
          <span className="flex flex-col items-center">
            <span className="text-p3 font-normal text-secondary">Main account</span>
            <span className="tabular-nums">$12,600.78</span>
          </span>
        }
      />
      <div>
        <div ref={balance} className="p-16">
          <BalanceCard variant="plain" title="Main account" value={12600.78} currency="USD" locale="en-US" />
        </div>
        <Payments variant="inset" />
      </div>
    </Screen>
  );
}

/** Scroll the page: when the balance leaves, its short version takes the middle of the bar. */
export const Summary: Story = { parameters: phone, render: (args) => <AccountScreen {...args} /> };

/** Test-only: the summary shows only after the balance has scrolled away. */
export const SummaryInteraction: Story = {
  ...Summary,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const screen = within(canvasElement).getByRole('region', { name: 'Screen' });
    const bar = canvasElement.querySelector('header')!;
    const summary = within(bar).getByText('$12,600.78').closest('[aria-hidden], [inert]');
    await expect(summary).toHaveAttribute('aria-hidden', 'true');
    await expect(bar).not.toHaveAttribute('data-scrolled');
    screen.scrollTop = 300;
    await waitFor(() => expect(bar).toHaveAttribute('data-scrolled'));
    await expect(within(bar).getByText('$12,600.78').closest('[aria-hidden="true"]')).toBeNull();
    screen.scrollTop = 0;
    await waitFor(() => expect(bar).not.toHaveAttribute('data-scrolled'));
    await expect(within(bar).getByText('$12,600.78').closest('[aria-hidden="true"]')).not.toBeNull();
  },
};

/** Press the title: it opens into the parts of the section. */
export const TitleMenu: Story = {
  parameters: phone,
  render: (args) => (
    <Screen>
      <Navbar
        {...args}
        variant="mobile"
        menu={<NavbarBackButton aria-label="Back" />}
        endContent={bell}
        start={
          <NavbarMenu title="Card •• 4821" description="Main account">
            <QuickActions aria-label="Card actions">
              <QuickAction icon={<Plus />}>Top up</QuickAction>
              <QuickAction icon={<Snowflake />}>Freeze</QuickAction>
              <QuickAction icon={<FileText />}>Details</QuickAction>
            </QuickActions>
            <ItemList aria-label="Card sections">
              <ListItem
                lines={1}
                href="#payments"
                title="Payments"
                startContent={<Clock aria-hidden className="size-20" />}
              />
              <ListItem
                lines={1}
                href="#settings"
                title="Card settings"
                startContent={<Gear aria-hidden className="size-20" />}
              />
            </ItemList>
          </NavbarMenu>
        }
      />
      <Payments />
    </Screen>
  ),
};

/** Test-only: the panel opens from the title, closes with its button and Escape, and gives the focus back. */
export const TitleMenuInteraction: Story = {
  ...TitleMenu,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const title = within(canvasElement).getByRole('button', { name: 'Card •• 4821' });
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(title);
    const panel = await body.findByRole('dialog', { name: 'Card •• 4821' });
    await expect(within(panel).getByRole('link', { name: 'Card settings' })).toBeInTheDocument();
    await userEvent.click(within(panel).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(title).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await body.findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(title).toHaveFocus());
  },
};

function FlowScreen(props: React.ComponentProps<typeof Navbar>) {
  const [step, setStep] = useState(1);
  return (
    <Screen>
      <Navbar
        {...props}
        variant="mobile"
        menu={
          <NavbarBackButton
            action={step === 1 ? 'close' : 'back'}
            aria-label={step === 1 ? 'Close' : 'Back'}
            onPress={() => setStep(Math.max(1, step - 1))}
          />
        }
        start={<NavbarProgress value={step} max={3} aria-label={`Step ${step} of 3`} />}
        endContent={<NavbarButton icon={<Question aria-hidden />} aria-label="Help" />}
      />
      <div className="flex flex-col gap-24 p-16">
        <h2 className="m-0 font-heading text-h2">{['Who to?', 'How much?', 'All correct?'][step - 1]}</h2>
        <Button size="lg" fullWidth isDisabled={step === 3} onPress={() => setStep(step + 1)}>
          Next
        </Button>
      </div>
    </Screen>
  );
}

/** Steps of a flow: the first one closes it, the next ones go back. */
export const Steps: Story = { parameters: phone, render: (args) => <FlowScreen {...args} /> };

/** Test-only: the cross turns into an arrow and the steps fill. */
export const StepsInteraction: Story = {
  ...Steps,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('img', { name: 'Step 1 of 3' })).toBeInTheDocument();
    await expect(c.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    await userEvent.click(c.getByRole('button', { name: 'Next' }));
    await expect(c.getByRole('img', { name: 'Step 2 of 3' })).toBeInTheDocument();
    await userEvent.click(c.getByRole('button', { name: 'Back' }));
    await expect(c.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  },
};

/** Buttons on their own surface and without it. The press area is the same. */
export const Buttons: Story = {
  parameters: { layout: 'padded', docs: { story: { inline: false, iframeHeight: 220 } } },
  render: (args) => (
    <div className="mx-auto flex w-390 max-w-full flex-col gap-16">
      {(['filled', 'plain'] as const).map((buttons) => (
        <article key={buttons} className="border border-secondary">
          <Navbar
            {...args}
            variant="mobile"
            buttons={buttons}
            start="Payments"
            menu={<NavbarBackButton aria-label="Back" />}
            endContent={bell}
          />
        </article>
      ))}
    </div>
  ),
};

/** Test-only: in a narrow window the brand and the links stand apart, whatever the alignment. */
export const NarrowInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="w-320 overflow-x-auto" tabIndex={0} role="group" aria-label="Narrow">
      {(['start', 'center'] as const).map((align) => (
        <article key={align}>
          <Navbar align={align} aria-label={align} start={<NavbarBrand mark="P">Perfect Bank</NavbarBrand>}>
            {links}
          </Navbar>
        </article>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const nav of within(canvasElement).getAllByRole('navigation')) {
      const brand = within(nav.closest('header')!).getByText('Perfect Bank');
      await expect(brand.getBoundingClientRect().right).toBeLessThanOrEqual(nav.getBoundingClientRect().left);
    }
  },
};

/** Test-only: ends with the panel of the desktop bar open, for the axe check. */
export const SectionOpenInteraction: Story = {
  ...Centered,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Payments' }));
    const panel = await opened('dialog', 'Payments');
    await expect(within(panel).getByRole('link', { name: /Transfers/ })).toBeVisible();
  },
};

/** Test-only: ends with the panel of the phone bar open, for the axe check. */
export const TitleMenuOpenInteraction: Story = {
  ...TitleMenu,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Card •• 4821' }));
    const panel = await opened('dialog', 'Card •• 4821');
    await expect(within(panel).getByRole('link', { name: 'Card settings' })).toBeVisible();
  },
};
