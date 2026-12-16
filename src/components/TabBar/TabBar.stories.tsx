import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { ClockCounterClockwise, CreditCard, House, User, Wallet } from 'lucevias';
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

const rows = ['bg-accent', 'bg-status-success', 'bg-status-warning', 'bg-status-danger', 'bg-status-info', 'bg-accent', 'bg-status-success'];

/** A phone-sized screen: the content scrolls under the bar and shows through it, blurred. Tap a tab: its icon turns filled. */
function Demo({ count = 5, showLabels = true, notifications = false }: DemoProps) {
  const [selected, setSelected] = useState('home');
  return (
    <div className="relative mx-auto h-320 w-390 max-w-full overflow-hidden border border-secondary bg-primary">
      <main tabIndex={0} aria-label="Payments" className="h-full space-y-8 overflow-y-auto p-16 pb-120 outline-none">
        {rows.map((bg, i) => (
          <div key={i} className="flex items-center gap-12 rounded-16 bg-secondary p-12">
            <span aria-hidden className={`size-40 shrink-0 rounded-full ${bg}`} />
            <span className="flex-1 text-p2 text-primary">Payment {i + 1}</span>
            <span className="text-p2 font-medium text-primary">−{(i + 1) * 340} ₽</span>
          </div>
        ))}
      </main>
      <div className="absolute inset-x-0 bottom-0">
        <TabBar showLabels={showLabels}>
          {tabs.slice(0, count).map(({ id, label, Icon }) => (
            <TabBarItem
              key={id}
              href={`#${id}`}
              icon={<Icon />}
              selectedIcon={<Icon weight="fill" />}
              isSelected={selected === id}
              onPress={() => setSelected(id)}
              notification={notifications ? (id === 'history' ? 3 : id === 'cards') || undefined : undefined}
            >
              {label}
            </TabBarItem>
          ))}
        </TabBar>
      </div>
    </div>
  );
}

const meta = {
  title: 'Navigation/Tab Bar',
  component: Demo,
  args: { count: 5, showLabels: true, notifications: false },
  argTypes: { count: { control: { type: 'range', min: 3, max: 5, step: 1 } } },
  parameters: {
    layout: 'padded',
    docs: { story: { inline: false, iframeHeight: 360 } },
  },
} satisfies Meta<typeof Demo>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Four tabs spread out evenly. */
export const FourTabs: Story = { args: { count: 4 } };

/** `showLabels={false}`: icons only, in a fully rounded bar. Labels stay for screen readers. */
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
