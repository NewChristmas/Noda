import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { CreditCard, House, User } from 'lucevias';
import { TabBar, TabBarItem } from './TabBar';

const meta = { title: 'Navigation/Tab Bar', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <TabBar aria-label="Five long names">
        <TabBarItem href="#1" icon={<House />} isSelected>
          Home
        </TabBarItem>
        <TabBarItem href="#2" icon={<CreditCard />} notification={1000}>
          Payments
        </TabBarItem>
        <TabBarItem href="#3" icon={<CreditCard />}>
          Transactions
        </TabBarItem>
        <TabBarItem href="#4" icon={<CreditCard />}>
          Investments
        </TabBarItem>
        <TabBarItem href="#5" icon={<User />} notification>
          Profile
        </TabBarItem>
      </TabBar>
      <TabBar aria-label="Three tabs">
        <TabBarItem href="#1" icon={<House />}>
          {long.label}
        </TabBarItem>
        <TabBarItem href="#2" icon={<CreditCard />}>
          Cards
        </TabBarItem>
        <TabBarItem href="#3" icon={<User />} isSelected>
          Me
        </TabBarItem>
      </TabBar>
    </Edge>
  ),
};
