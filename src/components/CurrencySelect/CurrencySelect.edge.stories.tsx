import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent, within } from 'storybook/test';
import { Edge, fits, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { CurrencySelect, type Currency } from './CurrencySelect';

const currencies: Currency[] = [
  { code: 'BTC-PERPETUAL-FUTURES-QUARTERLY', name: long.text },
  { code: 'USD', name: long.word + long.word, flag: 'usa' },
  { code: 'X' },
];

const meta = { title: 'Finance/Currency Select', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <CurrencySelect aria-label="Long code" currencies={currencies} />
      <CurrencySelect aria-label="Long code, small" size="sm" variant="ghost" currencies={currencies} />
      <div className="w-80">
        <CurrencySelect aria-label="Narrow" currencies={currencies} />
      </div>
      <CurrencySelect aria-label="One letter" currencies={currencies} defaultValue="X" />
      <CurrencySelect aria-label="No currencies" currencies={[]} />
      <CurrencySelect aria-label="Not in the list" value="EUR" currencies={currencies} />
    </Edge>
  ),
  play: fits,
};

export const OpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <CurrencySelect currencies={currencies} aria-label="Currency" />
    </Edge>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'));
    await popupFits('listbox');
  },
};
