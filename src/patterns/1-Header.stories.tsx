import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  ArrowsLeftRight,
  Bell,
  CaretLeft,
  CreditCard,
  DotsThree,
  House,
  MagnifyingGlass,
  PencilSimple,
  PlusCircle,
} from 'lucevias';
import { Button } from '../components/Button/Button';
import { IconButton } from '../components/IconButton/IconButton';
import { Navbar } from '../components/Navbar/Navbar';
import { SearchField } from '../components/SearchField/SearchField';
import { TabBar, TabBarItem } from '../components/TabBar/TabBar';
import { Tab, TabList, TabPanel, Tabs } from '../components/Tabs/Tabs';
import { Tag, TagGroup } from '../components/TagGroup/TagGroup';
import { Island, Screen } from './Screen';
import { PaymentRows } from './data';

const meta = {
  title: 'Patterns/1 Header',
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'The top of a screen: navbar, title and the actions next to it. Level one has a large title and a tab bar; from level two on there is “Back” and a centred title. The header height never changes between levels.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const note = (story: string) => ({ docs: { description: { story } } });

export const SecondLevel: Story = {
  name: '1.1 · Second-level navbar',
  parameters: note(
    '“Back” on the left, the title in the centre, one or two actions on the right. No tab bar: the person went deeper and goes back the same way.',
  ),
  render: () => (
    <Screen
      header={
        <Navbar
          variant="mobile"
          start="Travel card"
          menu={<IconButton variant="ghost" icon={<CaretLeft />} aria-label="Back" />}
          endContent={<IconButton variant="ghost" icon={<PencilSimple />} aria-label="Edit card" />}
        />
      }
    >
      <Island title="Recent payments">
        <PaymentRows />
      </Island>
    </Screen>
  ),
};

export const FirstLevel: Story = {
  name: '1.2 · First-level large title',
  parameters: note(
    'The large title on the left is the accent of the screen. No “Back”. The main action — add — is an icon on the right of the title row. The tab bar switches first-level sections only.',
  ),
  render: () => (
    <Screen
      header={
        <div className="flex items-center justify-between px-16 pt-16 pb-8">
          <h1 className="font-heading text-h3">Payments</h1>
          <div className="flex gap-4">
            <IconButton variant="ghost" icon={<Bell />} aria-label="Notifications" />
            <IconButton variant="secondary" icon={<PlusCircle />} aria-label="New payment" />
          </div>
        </div>
      }
      footer={
        <div className="-mx-16 -mb-16">
          <TabBar>
            <TabBarItem href="#home" icon={<House />}>
              Home
            </TabBarItem>
            <TabBarItem href="#cards" icon={<CreditCard />} notification={2}>
              Cards
            </TabBarItem>
            <TabBarItem href="#payments" icon={<ArrowsLeftRight />} isSelected>
              Payments
            </TabBarItem>
            <TabBarItem href="#more" icon={<DotsThree />}>
              More
            </TabBarItem>
          </TabBar>
        </div>
      }
    >
      <Island title="Today">
        <PaymentRows count={2} />
      </Island>
      <Island title="Yesterday">
        <PaymentRows />
      </Island>
    </Screen>
  ),
};

function SearchInRow() {
  const [open, setOpen] = useState(false);
  return (
    <Screen
      header={
        <div className="flex h-56 items-center gap-8 px-12">
          {open ? (
            <>
              <SearchField autoFocus aria-label="Search payments" placeholder="Search payments" className="flex-1" />
              <Button variant="ghost" size="sm" onPress={() => setOpen(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <>
              <h1 className="flex-1 px-4 font-heading text-h3">Payments</h1>
              <IconButton
                variant="ghost"
                icon={<MagnifyingGlass />}
                aria-label="Search"
                onPress={() => setOpen(true)}
              />
            </>
          )}
        </div>
      }
    >
      <Island title="Today">
        <PaymentRows />
      </Island>
    </Screen>
  );
}

export const SearchInTheRow: Story = {
  name: '1.3 · Search behind a magnifier',
  parameters: note(
    'Search is a magnifier in the header row. Pressing it puts the field in place of the title with focus in it; “Cancel” brings the title back. The header keeps its height, so nothing below moves.',
  ),
  render: () => <SearchInRow />,
};

export const FilterChips: Story = {
  name: '1.4 · Filter chips under the header',
  parameters: note(
    'A row of chips under the header row. It scrolls from edge to edge, and the first chip starts on the title line (24 from the screen edge). Selected chips turn solid; the list below updates at once, with no “Apply”.',
  ),
  render: () => (
    <Screen
      header={
        <>
          <h1 className="px-16 pt-16 pb-8 font-heading text-h3">Payments</h1>
          <div className="overflow-x-auto px-16 pb-8">
            <TagGroup
              aria-label="Filter payments"
              selectionMode="multiple"
              defaultSelectedKeys={['out']}
              size="md"
              className="w-max [&_[role=grid]]:flex-nowrap"
            >
              <Tag id="out">Outgoing</Tag>
              <Tag id="in">Incoming</Tag>
              <Tag id="cards">Cards</Tag>
              <Tag id="transfers">Transfers</Tag>
              <Tag id="subs">Subscriptions</Tag>
            </TagGroup>
          </div>
        </>
      }
    >
      <Island title="Today">
        <PaymentRows count={2} />
      </Island>
    </Screen>
  ),
};

export const SectionTabs: Story = {
  name: '1.5 · Sections of a screen as tabs',
  parameters: note(
    'Tabs run the full width, right under the header row, with quiet grey counts. Use tabs only when the sections really are different screens; everything about one object is one feed of cards.',
  ),
  render: () => (
    <Screen
      header={
        <Navbar
          variant="mobile"
          start="Travel card"
          menu={<IconButton variant="ghost" icon={<CaretLeft />} aria-label="Back" />}
        />
      }
    >
      <Tabs variant="underline" defaultSelectedKey="payments" className="-mx-8 -mt-8">
        <TabList aria-label="Card sections" className="bg-primary px-8">
          <Tab id="payments" title="Payments" count={12} />
          <Tab id="limits" title="Limits" />
          <Tab id="settings" title="Settings" />
        </TabList>
        <TabPanel id="payments" className="px-8 pt-8">
          <Island>
            <PaymentRows />
          </Island>
        </TabPanel>
        <TabPanel id="limits" className="px-8 pt-8">
          <Island title="Limits">
            <p className="px-16 pb-16 text-p2 text-secondary">Daily limit $2,000.</p>
          </Island>
        </TabPanel>
        <TabPanel id="settings" className="px-8 pt-8">
          <Island title="Settings">
            <p className="px-16 pb-16 text-p2 text-secondary">Card settings.</p>
          </Island>
        </TabPanel>
      </Tabs>
    </Screen>
  ),
};
