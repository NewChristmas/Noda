import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowUpRight, Bell, Plus, Receipt, Repeat } from 'lucevias';
import { expect, userEvent, within } from 'storybook/test';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { Avatar } from '../Avatar/Avatar';
import { BalanceCard } from '../BalanceCard/BalanceCard';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Boreal } from '../Boreal/Boreal';
import { Progress } from '../Progress/Progress';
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
    <IconButton variant="glass" aria-label="Receipts" icon={<Receipt aria-hidden />} />
    <IconButton variant="glass" aria-label="Notifications, 3 new" dot icon={<Bell aria-hidden />} />
  </>
);

const quickActions = (glass: boolean) => (
  <QuickActions glass={glass} aria-label="Account actions">
    <QuickAction icon={<Plus />}>Top up</QuickAction>
    <QuickAction icon={<ArrowUpRight />}>Send</QuickAction>
    <QuickAction icon={<Repeat />}>Exchange</QuickAction>
  </QuickActions>
);

const balance = (glass: boolean) => (
  <BalanceCard
    variant="plain"
    title="Total balance"
    value={12600.78}
    currency="USD"
    locale="en-US"
    caption="Updated today, 9:41"
    chartData={rising}
  >
    {quickActions(glass)}
  </BalanceCard>
);

const meta = {
  title: 'Layout/Home Header',
  component: HomeHeader,
  args: {
    variant: 'drape',
    tone: 'success',
    startContent: profile,
    search: <SearchField variant="glass" placeholder="Search" />,
    actions: buttons,
    children: balance(true),
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['drape', 'glow'] },
    tone: { control: 'inline-radio', options: ['neutral', 'success', 'info', 'danger'] },
    color: { control: 'color' },
    background: { control: false },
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
      <HomeHeader {...args} tone={isUp ? 'success' : 'danger'}>
        <SegmentedControl
          variant="glass"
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
          {quickActions(true)}
        </BalanceCard>
      </HomeHeader>
    );
  },
};

export const BrandColor: Story = { args: { color: '#8346d1' } };

/** The controls of the top row sit on a plain surface here, so they are not glass. The tiles let the light through by themselves. */
export const Glow: Story = {
  args: {
    variant: 'glow',
    children: balance(false),
    search: <SearchField placeholder="Search" />,
    actions: (
      <>
        <IconButton variant="tertiary" aria-label="Receipts" icon={<Receipt aria-hidden />} />
        <IconButton variant="tertiary" aria-label="Notifications, 3 new" dot icon={<Bell aria-hidden />} />
      </>
    ),
  },
};

export const CustomContent: Story = {
  args: {
    tone: 'info',
    search: undefined,
    children: (
      <div className="flex flex-col gap-24">
        <div className="flex flex-col gap-4">
          <h1 className="m-0 font-heading text-h2">Good morning, Aleksey</h1>
          <p className="m-0 text-p2 text-secondary">Two lessons left to keep your 12-day streak.</p>
        </div>
        <div className="flex flex-col gap-16 rounded-(--shape-card-container) p-16 glass">
          <Progress label="Daily goal" showValueLabel valueLabel="3 of 5 lessons" value={60} />
          <Button className="w-full">Continue</Button>
        </div>
      </div>
    ),
  },
};

export const CustomBackground: Story = { args: { background: <Boreal /> } };

export const HomeHeaderInteraction: Story = {
  ...FollowsTheBalance,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: 'Travel' }));
    await expect(canvas.getByRole('region', { name: 'Travel account' })).toBeVisible();
    // The sliding thumb goes under the labels: nothing may cover the one it leaves.
    const label = canvas.getByText('Main');
    const box = label.getBoundingClientRect();
    const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    await expect(label.contains(top) || top?.contains(label)).toBe(true);
    // Fast switching ends on the last choice.
    for (const name of ['Main', 'Travel', 'Main']) await userEvent.click(canvas.getByRole('radio', { name }));
    await expect(canvas.getByRole('region', { name: 'Main account' })).toBeVisible();
  },
};
