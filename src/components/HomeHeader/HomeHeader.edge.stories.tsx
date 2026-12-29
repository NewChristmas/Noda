import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowUpRight, Bell, Plus, Receipt } from 'lucevias';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Avatar } from '../Avatar/Avatar';
import { BalanceCard } from '../BalanceCard/BalanceCard';
import { IconButton } from '../IconButton/IconButton';
import { QuickAction, QuickActions } from '../QuickActions/QuickActions';
import { SearchField } from '../SearchField/SearchField';
import { HomeHeader } from './HomeHeader';

const meta = { title: 'Layout/Home Header', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <HomeHeader
        aria-label="Everything, long"
        startContent={<Avatar name="Aleksey Kolesnikov" />}
        search={<SearchField variant="glass" aria-label="Search the app" placeholder={long.label} />}
        actions={
          <>
            <IconButton variant="glass" aria-label="Receipts" icon={<Receipt aria-hidden />} />
            <IconButton variant="glass" aria-label="Notifications, 3 new" dot icon={<Bell aria-hidden />} />
          </>
        }
      >
        <BalanceCard
          variant="plain"
          title={long.label}
          value={-9876543210.99}
          currency="RUB"
          locale="ru-RU"
          caption={long.text}
          chartData={[3, 1, 2]}
        >
          <QuickActions glass aria-label="Account actions">
            <QuickAction icon={<Plus />}>Top up the balance</QuickAction>
            <QuickAction icon={<ArrowUpRight />}>Transfer</QuickAction>
            <QuickAction icon={<Plus />}>Subscriptions</QuickAction>
          </QuickActions>
        </BalanceCard>
      </HomeHeader>
      {/* Not a second banner: a page has one. */}
      <HomeHeader role="group" aria-label="Only a balance">
        <BalanceCard variant="plain" title="Balance" value={0} currency="USD" locale="en-US" />
      </HomeHeader>
      <HomeHeader
        role="group"
        aria-label="Only buttons"
        actions={<IconButton aria-label="Add" icon={<Plus aria-hidden />} />}
      />
    </Edge>
  ),
};
