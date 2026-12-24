import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { NumberTicker } from './NumberTicker';

const meta = { title: 'Animation/Number Ticker', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <div className="flex flex-col gap-12 font-heading text-h3 text-primary">
        <NumberTicker value={0} locale="en-US" />
        <NumberTicker value={-0.05} locale="en-US" format={{ minimumFractionDigits: 2 }} />
        <NumberTicker value={9876543210.99} locale="en-US" format={{ style: 'currency', currency: 'USD' }} />
        <NumberTicker value={1234567.5} locale="ru-RU" format={{ style: 'currency', currency: 'RUB' }} />
        <NumberTicker value={98400} locale="en-US" format={{ notation: 'compact' }} />
        <NumberTicker value={2026} locale="ar-EG" />
      </div>
      {/* The size comes from the text around it. */}
      <p className="text-p2 text-secondary">
        You have <NumberTicker value={1204} locale="en-US" className="font-medium text-primary" /> points to spend
        before the end of the month.
      </p>
    </Edge>
  ),
};
