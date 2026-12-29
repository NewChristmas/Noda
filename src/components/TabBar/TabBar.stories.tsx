import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { ClockCounterClockwise, CreditCard, House, User, Wallet } from 'lucevias';
import { Phone } from '../../../.storybook/phone';
import { TabBar, TabBarItem } from './TabBar';

const tabs = [
  { id: 'home', label: 'Home', Icon: House },
  { id: 'payments', label: 'Payments', Icon: Wallet },
  { id: 'history', label: 'History', Icon: ClockCounterClockwise },
  { id: 'cards', label: 'Cards', Icon: CreditCard },
  { id: 'profile', label: 'Profile', Icon: User },
];

interface DemoProps {
  /** How many tabs to show, 3–5. */
  count?: number;
  showLabels?: boolean;
  notifications?: boolean;
}

const rows = [
  { title: 'Green Market', when: 'Today, 14:20', amount: '−$42.80', bg: 'bg-status-success' },
  { title: 'City Taxi', when: 'Today, 9:05', amount: '−$11.40', bg: 'bg-status-warning' },
  { title: 'Corner Coffee', when: 'Yesterday, 8:47', amount: '−$4.50', bg: 'bg-status-danger' },
  { title: 'Music Family', when: 'December 21', amount: '−$9.99', bg: 'bg-status-info' },
  { title: 'Rent', when: 'December 20', amount: '−$980.00', bg: 'bg-accent' },
  { title: 'Pharmacy', when: 'December 20', amount: '−$16.25', bg: 'bg-status-success' },
  { title: 'Cinema', when: 'December 19', amount: '−$24.00', bg: 'bg-status-danger' },
  { title: 'Bookshop', when: 'December 18', amount: '−$31.40', bg: 'bg-status-info' },
];

/** A phone-sized screen: the content scrolls under the bar and shows through it, blurred. Tap a tab: the fill moves to it. */
function Demo({ count = 5, showLabels = true, notifications = false }: DemoProps) {
  const [selected, setSelected] = useState('home');
  return (
    <Phone
      label="Payments"
      height="h-560"
      footer={
        <TabBar showLabels={showLabels}>
          {tabs.slice(0, count).map(({ id, label, Icon }) => (
            <TabBarItem
              key={id}
              href={`#${id}`}
              icon={<Icon />}
              isSelected={selected === id}
              onPress={() => setSelected(id)}
              notification={notifications ? (id === 'history' ? 3 : id === 'cards') || undefined : undefined}
            >
              {label}
            </TabBarItem>
          ))}
        </TabBar>
      }
    >
      <div className="space-y-8 p-16 pb-120">
        {rows.map(({ title, when, amount, bg }) => (
          <div key={title} className="flex items-center gap-12 rounded-16 bg-secondary p-12">
            <span aria-hidden className={`size-40 shrink-0 rounded-full ${bg}`} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-p2 font-medium text-primary">{title}</span>
              <span className="text-p3 text-secondary">{when}</span>
            </span>
            <span className="text-p2 font-medium text-primary">{amount}</span>
          </div>
        ))}
      </div>
    </Phone>
  );
}

const meta = {
  title: 'Navigation/Tab Bar',
  component: Demo,
  args: { count: 5, showLabels: true, notifications: false },
  argTypes: { count: { control: { type: 'range', min: 3, max: 5, step: 1 } } },
  parameters: {
    layout: 'padded',
    docs: { story: { inline: false, iframeHeight: 640 } },
  },
} satisfies Meta<typeof Demo>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Four tabs spread out evenly. */
export const FourTabs: Story = { args: { count: 4 } };

/** `showLabels={false}`: icons only, in a lower bar. Labels stay for screen readers. */
export const IconsOnly: Story = { args: { showLabels: false } };

/** `notification` on a Tab Bar Item: a number shows a count, `true` a dot. Screen readers hear “History 3 new”. */
export const Notifications: Story = { args: { notifications: true } };

/** Test-only: tapping a tab moves the selection; counts reach screen readers. */
export const Select: Story = {
  tags: ['!dev', '!autodocs'],
  args: { notifications: true },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(canvas.getByRole('link', { name: 'Cards new' }));
    await expect(canvas.getByRole('link', { name: 'Cards new' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
    await expect(canvas.getByRole('link', { name: 'History 3 new' })).toBeVisible();
  },
};

/** Test-only: icons-only items keep their names. */
export const IconsOnlyNames: Story = {
  tags: ['!dev', '!autodocs'],
  args: { showLabels: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Payments' })).toBeVisible();
    await expect(canvas.getByRole('navigation', { name: 'Sections' })).toBeVisible();
  },
};
