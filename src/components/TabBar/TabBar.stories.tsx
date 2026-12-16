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

/** A phone-sized screen with content under the bar. Tap a tab: its icon jumps and turns filled. */
function Demo({ count = 5, showLabels = true, notifications = false }: DemoProps) {
  const [selected, setSelected] = useState('home');
  return (
    <div className="mx-auto flex h-320 w-390 max-w-full flex-col overflow-hidden border border-secondary bg-secondary">
      <main className="flex-1 space-y-12 p-16">
        {Array.from({ length: 3 }, (_, i) => <div key={i} className="h-64 rounded-16 bg-primary" />)}
      </main>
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
  );
}

const meta = {
  title: 'Navigation/Tab Bar',
  component: Demo,
  args: { count: 5, showLabels: true, notifications: false },
  argTypes: { count: { control: { type: 'range', min: 3, max: 5, step: 1 } } },
  parameters: { layout: 'padded', docs: { story: { inline: false, iframeHeight: 360 } } },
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
