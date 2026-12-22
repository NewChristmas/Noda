import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow, long } from '../../../.storybook/edge';
import { CurrencyExchange } from './CurrencyExchange';

const meta = { title: 'Finance/Currency Exchange', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <CurrencyExchange
        defaultFrom="USD"
        defaultTo="JPY"
        defaultAmount="987654321.99"
        rate={151.4}
        balances={{ USD: 9999999999.99, JPY: 0 }}
        onSubmit={() => {}}
        submitLabel={long.label}
        details={[{ label: long.label, value: '$1 234 567.89' }]}
        defaultDetailsExpanded
      />
    </Edge>
  ),
};
