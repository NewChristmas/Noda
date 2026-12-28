import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { opened } from '../../../.storybook/opened';
import { expect, screen, userEvent, within } from 'storybook/test';
import { ru } from '../../locales/ru';
import { LocaleProvider } from '../LocaleProvider/LocaleProvider';
import { CurrencySelect } from './CurrencySelect';
import { commonCurrencies, type Currency } from './currencies';

/** Coins and other assets pass their own icon. */
const coin = (bg: string, letter: string) => (
  <svg viewBox="0 0 20 20">
    <circle cx="10" cy="10" r="10" fill={bg} />
    <text x="10" y="14" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fff">
      {letter}
    </text>
  </svg>
);
const assets: Currency[] = [
  { code: 'NDA', name: 'Noda token', icon: coin('#16a36a', 'N'), decimals: 4 },
  { code: 'LUX', name: 'Lucevias credit', icon: coin('#6d5dfc', 'L'), decimals: 4 },
  { code: 'USD', name: 'US dollar', flag: 'usa' },
];

const meta = {
  title: 'Finance/Currency Select',
  component: CurrencySelect,
  args: { defaultValue: 'USD', size: 'md', variant: 'filled', isDisabled: false },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    variant: { control: 'inline-radio', options: ['filled', 'ghost'] },
    currencies: { control: false },
  },
  parameters: { docs: { story: { iframeHeight: 420 } } },
} satisfies Meta<typeof CurrencySelect>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-16">
      <CurrencySelect size="sm" defaultValue="EUR" />
      <CurrencySelect size="md" defaultValue="EUR" />
      <CurrencySelect size="md" variant="ghost" defaultValue="GBP" />
    </div>
  ),
};

export const CustomAssets: Story = { args: { currencies: assets, defaultValue: 'NDA' } };

export const Controlled: Story = {
  render: function Render(args) {
    const [code, setCode] = useState('EUR');
    return (
      <div className="flex items-center gap-12">
        <CurrencySelect {...args} value={code} onChange={setCode} defaultValue={undefined} />
        <span className="text-p2 text-secondary">Selected: {code}</span>
      </div>
    );
  },
};

/** A shorter list of built-in currencies is still named in the app's language; your own names stay. */
export const LocalizedShortListInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LocaleProvider locale="ru" messages={ru}>
      <CurrencySelect
        aria-label="Валюта"
        currencies={[...commonCurrencies.filter((c) => c.code === 'EUR'), { code: 'USD', name: 'My dollars' }]}
      />
    </LocaleProvider>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'));
    await opened('listbox');
    await expect(await screen.findByRole('option', { name: 'EUR' })).toHaveTextContent('Евро');
    await expect(screen.getByRole('option', { name: 'USD' })).toHaveTextContent('My dollars');
  },
};
