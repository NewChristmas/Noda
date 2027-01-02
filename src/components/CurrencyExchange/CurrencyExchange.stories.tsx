import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { CurrencyExchange } from './CurrencyExchange';

// Demo rates against the US dollar.
const perUsd: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  CHF: 0.88,
  JPY: 151.4,
  CNY: 7.24,
  AED: 3.67,
  TRY: 34.2,
  KZT: 497,
  GEL: 2.71,
  AMD: 387,
  RUB: 92.5,
};
const rate = (from: string, to: string) => (perUsd[from] && perUsd[to] ? perUsd[to] / perUsd[from] : undefined);
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const meta = {
  title: 'Finance/Currency Exchange',
  component: CurrencyExchange,
  args: {
    defaultFrom: 'USD',
    defaultTo: 'EUR',
    defaultAmount: '250',
    rate,
    balances: { USD: 1240.8, EUR: 0, GBP: 310.5 },
    formatEquivalent: (amount: number, code: string) =>
      code === 'USD' ? null : `≈ ${usd.format(amount / perUsd[code])}`,
    details: [
      { label: 'Fee', value: '$1.50' },
      { label: 'Arrives', value: 'Instantly' },
    ],
    onSubmit: () => {},
    submitLabel: 'Review exchange',
    defaultDetailsExpanded: false,
  },
  argTypes: { rate: { control: false }, formatEquivalent: { control: false }, details: { control: false } },
  decorators: [
    (Story) => (
      <div className="w-[400px]">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { iframeHeight: 560 } } },
} satisfies Meta<typeof CurrencyExchange>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const DetailsOpen: Story = { args: { defaultDetailsExpanded: true } };
export const NotEnoughBalance: Story = { args: { defaultAmount: '5000' } };
export const Empty: Story = { args: { defaultAmount: '' } };

/** Balances show cents: 1,240.80, not 1,240.8. */
export const BalanceInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { locale: 'en-US' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText(/1,240\.80 USD/)).toBeVisible();
    await expect(within(canvasElement).queryByRole('heading')).toBeNull();
  },
};

/** The currency pickers are pills that show on their card, in both themes. */
export const PickerFillInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const pickers = within(canvasElement).getAllByRole('button', { name: /Currency to (pay|receive)/ });
    await expect(pickers).toHaveLength(2);
    for (const picker of pickers) {
      const card = picker.closest('section')!;
      await expect(getComputedStyle(picker).backgroundColor).not.toBe(getComputedStyle(card).backgroundColor);
    }
  },
};

/** On a grey screen the cards are white, so the pills are grey. */
export const PickerFillOnGreyInteraction: Story = {
  ...PickerFillInteraction,
  render: (args) => (
    <div data-surface="secondary" className="bg-secondary p-16">
      <CurrencyExchange {...args} />
    </div>
  ),
};
