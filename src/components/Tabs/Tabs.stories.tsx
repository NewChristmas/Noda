import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { CalendarBlank, ListBullets, User } from 'lucevias';
import { Tab, TabList, TabPanel, Tabs, type TabsSize, type TabsVariant } from './Tabs';

const meta = {
  title: 'Navigation/Tabs',
  component: Tabs,
  args: { variant: 'underline', size: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['underline', 'pill', 'segmented'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    keyboardActivation: { control: 'inline-radio', options: ['automatic', 'manual'] },
    isDisabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Tabs>;
export default meta;
type Story = StoryObj<typeof meta>;

const panels = (
  <>
    <TabPanel id="accounts">Your accounts and balances.</TabPanel>
    <TabPanel id="cards">Your cards and limits.</TabPanel>
    <TabPanel id="deposits">Your deposits and rates.</TabPanel>
    <TabPanel id="loans">Your loans and schedules.</TabPanel>
  </>
);

const list = (
  <TabList aria-label="Products">
    <Tab id="accounts" title="Accounts" />
    <Tab id="cards" title="Cards" count={3} />
    <Tab id="deposits" title="Deposits" />
    <Tab id="loans" title="Loans" isDisabled />
  </TabList>
);

export const Playground: Story = {
  render: (args) => (
    <Tabs {...args}>
      {list}
      {panels}
    </Tabs>
  ),
};

/** Test-only: runs the interaction of Playground; hidden from the sidebar and docs. */
export const PlaygroundInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('tab', { name: /Accounts/ }));
    await userEvent.keyboard('{ArrowRight}');
    await expect(c.getByRole('tab', { name: /Cards/ })).toHaveAttribute('aria-selected', 'true');
    await expect(c.getByRole('tabpanel')).toHaveTextContent('Your cards');
  },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col gap-24">
      {(['underline', 'pill', 'segmented'] as TabsVariant[]).flatMap((variant) =>
        (['sm', 'md', 'lg'] as TabsSize[]).map((size) => (
          <Tabs key={variant + size} variant={variant} size={size} defaultSelectedKey="accounts">
            <TabList aria-label={`${variant} ${size}`}>
              <Tab id="accounts" title="Accounts" />
              <Tab id="cards" title="Cards" count={3} />
              <Tab id="deposits" title="Deposits" />
              <Tab id="loans" title="Loans" isDisabled />
            </TabList>
          </Tabs>
        )),
      )}
    </div>
  ),
};

export const WithIcons: Story = {
  render: (args) => (
    <Tabs {...args} variant="pill">
      <TabList aria-label="Views">
        <Tab id="profile" icon={<User aria-hidden />} title="Profile" />
        <Tab id="list" icon={<ListBullets aria-hidden />} title="List" count={12} />
        <Tab id="calendar" icon={<CalendarBlank aria-hidden />} title="Calendar" />
      </TabList>
      <TabPanel id="profile">Profile</TabPanel>
      <TabPanel id="list">List</TabPanel>
      <TabPanel id="calendar">Calendar</TabPanel>
    </Tabs>
  ),
};

export const Scrolling: Story = {
  render: (args) => (
    <div className="w-240">
      <Tabs {...args}>
        <TabList aria-label="Many tabs">
          {['Overview', 'Accounts', 'Cards', 'Deposits', 'Loans', 'Insurance', 'Investments'].map((t) => (
            <Tab key={t} id={t} title={t} />
          ))}
        </TabList>
      </Tabs>
    </div>
  ),
};

/** The edge with more tabs fades, and a half-hidden tab comes into view when it is pressed. */
export const ScrollingInteraction: Story = {
  ...Scrolling,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const tabs = within(canvasElement).getByRole('tablist');
    await waitFor(() => expect(tabs.style.maskImage).toContain('transparent'));
    const cards = within(tabs).getByRole('tab', { name: 'Cards' });
    const hidden = () => cards.getBoundingClientRect().right - tabs.getBoundingClientRect().right;
    await expect(hidden()).toBeGreaterThan(0);
    await userEvent.click(cards);
    // Past the fade, so the start of the next tab shows too.
    await waitFor(() => expect(hidden()).toBeLessThanOrEqual(-39));
    await expect(tabs.scrollLeft).toBeGreaterThan(0);
  },
};

export const Disabled: Story = {
  render: (args) => (
    <Tabs {...args} isDisabled>
      {list}
      {panels}
    </Tabs>
  ),
};
