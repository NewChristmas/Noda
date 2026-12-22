import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { BalanceCard } from './BalanceCard';

const meta = { title: 'Finance/Balance Card', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <BalanceCard title={long.label} value={0} currency="USD" chartData={[0, 0]} caption={long.text} />
      <BalanceCard title="Large and negative" value={-9876543210.99} currency="RUB" locale="ru-RU" chartData={[3]} />
    </Edge>
  ),
};
