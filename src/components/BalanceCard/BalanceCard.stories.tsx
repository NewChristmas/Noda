import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowUpRight, ArrowsLeftRight, Plus } from 'lucevias';
import { CurrencySelect } from '../CurrencySelect/CurrencySelect';
import { QuickAction, QuickActions } from '../QuickActions/QuickActions';
import { TrendChip } from '../TrendChip/TrendChip';
import { BalanceCard } from './BalanceCard';

const week = [11820, 11910, 11760, 11990, 11940, 12180, 12600.78];

const meta = {
  title: 'Finance/Balance Card',
  component: BalanceCard,
  args: {
    variant: 'card',
    title: 'Total balance',
    value: 12600.78,
    currency: 'USD',
    locale: 'en-US',
    caption: 'Updated today, 9:41',
    chartData: week,
    tone: 'success',
    defaultValueHidden: false,
    hideToggle: true,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['card', 'plain'] },
    tone: { control: 'inline-radio', options: ['neutral', 'success', 'danger'] },
    chartData: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-[400px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BalanceCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithActions: Story = {
  render: (args) => (
    <BalanceCard
      {...args}
      trend={<TrendChip size="sm">3.6%</TrendChip>}
      caption="this week"
      headerEnd={<CurrencySelect size="sm" variant="ghost" defaultValue="USD" aria-label="Balance currency" />}
    >
      <QuickActions aria-label="Account actions">
        <QuickAction icon={<Plus />}>Top up</QuickAction>
        <QuickAction icon={<ArrowUpRight />}>Send</QuickAction>
        <QuickAction icon={<ArrowsLeftRight />}>Exchange</QuickAction>
      </QuickActions>
    </BalanceCard>
  ),
};

export const Hidden: Story = { args: { defaultValueHidden: true } };
export const Plain: Story = { args: { variant: 'plain' } };
