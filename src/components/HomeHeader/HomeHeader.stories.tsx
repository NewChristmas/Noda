import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowUpRight, Bell, Plus, Receipt, Repeat } from 'lucevias';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { Avatar } from '../Avatar/Avatar';
import { BalanceCard } from '../BalanceCard/BalanceCard';
import { IconButton } from '../IconButton/IconButton';
import { QuickAction, QuickActions } from '../QuickActions/QuickActions';
import { SegmentedControl, SegmentedControlItem } from '../SegmentedControl/SegmentedControl';
import { SearchField } from '../SearchField/SearchField';
import { TrendChip } from '../TrendChip/TrendChip';
import { HomeHeader } from './HomeHeader';

const rising = [11820, 11910, 11760, 11990, 11940, 12180, 12600.78];
const falling = [5230, 5180, 5260, 4990, 5040, 4720, 4310.4];

const profile = (
  <IconButton
    variant="ghost"
    aria-label="Profile"
    icon={<Avatar aria-hidden src={placeholder} shape="square" size={40} />}
  />
);

const buttons = (
  <>
    <IconButton variant="tertiary" aria-label="Receipts" icon={<Receipt aria-hidden />} />
    <IconButton variant="tertiary" aria-label="Notifications, 3 new" dot icon={<Bell aria-hidden />} />
  </>
);

const quickActions = (
  <QuickActions solidIcons aria-label="Account actions">
    <QuickAction icon={<Plus />}>Top up</QuickAction>
    <QuickAction icon={<ArrowUpRight />}>Send</QuickAction>
    <QuickAction icon={<Repeat />}>Exchange</QuickAction>
  </QuickActions>
);

const balance = (
  <BalanceCard
    variant="plain"
    title="Total balance"
    value={12600.78}
    currency="USD"
    locale="en-US"
    caption="Updated today, 9:41"
    chartData={rising}
  >
    {quickActions}
  </BalanceCard>
);

const meta = {
  title: 'Layout/Home Header',
  component: HomeHeader,
  args: {
    glow: 'success',
    startContent: profile,
    search: <SearchField placeholder="Search" />,
    actions: buttons,
    children: balance,
  },
  argTypes: {
    glow: { control: 'inline-radio', options: ['neutral', 'success', 'info', 'danger'] },
    glowColor: { control: 'color' },
    startContent: { control: false },
    search: { control: false },
    actions: { control: false },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-[400px] max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof HomeHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const accounts = {
  main: { title: 'Main account', value: 12600.78, chart: rising, trend: 'up', change: '3.6%' },
  travel: { title: 'Travel account', value: 4310.4, chart: falling, trend: 'down', change: '17.6%' },
} as const;

export const FollowsTheBalance: Story = {
  args: { children: null },
  render: function FollowsTheBalance(args) {
    const [key, setKey] = useState<keyof typeof accounts>('main');
    const account = accounts[key];
    const isUp = account.trend === 'up';
    return (
      <HomeHeader {...args} glow={isUp ? 'success' : 'danger'}>
        <SegmentedControl
          aria-label="Account"
          selectedKey={key}
          onSelectionChange={(next) => setKey(next as keyof typeof accounts)}
        >
          <SegmentedControlItem value="main">Main</SegmentedControlItem>
          <SegmentedControlItem value="travel">Travel</SegmentedControlItem>
        </SegmentedControl>
        <BalanceCard
          variant="plain"
          title={account.title}
          value={account.value}
          currency="USD"
          locale="en-US"
          tone={isUp ? 'success' : 'danger'}
          trend={
            <TrendChip size="sm" trend={account.trend}>
              {account.change}
            </TrendChip>
          }
          caption="this week"
          chartData={[...account.chart]}
        >
          {quickActions}
        </BalanceCard>
      </HomeHeader>
    );
  },
};

export const BrandColor: Story = { args: { glowColor: 'var(--noda-purple-400)' } };

export const WithoutSearch: Story = { args: { search: undefined, glow: 'neutral' } };

export const AlwaysDark: Story = {
  render: (args) => (
    <div data-theme="dark">
      <HomeHeader {...args} />
    </div>
  ),
};

export const HomeHeaderInteraction: Story = {
  ...FollowsTheBalance,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const light = () => getComputedStyle(canvasElement.querySelector('.noda-home-header-glow')!).color;
    const before = light();
    await userEvent.click(canvas.getByRole('radio', { name: 'Travel' }));
    await expect(canvas.getByRole('region', { name: 'Travel account' })).toBeVisible();
    await waitFor(() => expect(light()).not.toBe(before));
  },
};
