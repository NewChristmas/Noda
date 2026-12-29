import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { AmountInput } from '../AmountInput/AmountInput';
import { Button } from '../Button/Button';
import { NumberPad } from './NumberPad';

const meta = {
  title: 'Forms/Number Pad',
  component: NumberPad,
  args: { variant: 'plain', maxFractionDigits: 2, maxIntegerDigits: 9, locale: 'en-US', isDisabled: false },
  argTypes: { variant: { control: 'inline-radio', options: ['plain', 'filled'] } },
  decorators: [
    (Story) => (
      <div className="w-344 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NumberPad>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Filled: Story = { args: { variant: 'filled' } };

/** Whole numbers only: the separator key is gone. */
export const WholeNumbers: Story = { args: { maxFractionDigits: 0 } };

export const Disabled: Story = { args: { isDisabled: true } };

/** With `inputMode="none"` a tap on the amount doesn't open the system keyboard, so the caret and paste still work. */
export const WithAmount: Story = {
  render: function Render(args) {
    const [amount, setAmount] = useState('1250.5');
    return (
      <div className="flex flex-col gap-24">
        <AmountInput
          aria-label="Amount"
          prefix="$"
          locale="en-US"
          inputMode="none"
          value={amount}
          onChange={setAmount}
        />
        <NumberPad {...args} value={amount} onChange={setAmount} />
        <Button size="lg" fullWidth isDisabled={!Number(amount)}>
          Continue
        </Button>
      </div>
    );
  },
};

export const NumberPadInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn(), maxIntegerDigits: 4 },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const press = async (...names: string[]) => {
      for (const name of names) await userEvent.click(c.getByRole('button', { name }));
    };
    // A zero in front goes away, the third digit after the separator and the fifth before it are not taken.
    await press('0', '1', '2', '5', '0', '9');
    await expect(args.onChange).toHaveBeenLastCalledWith('1250');
    await press('Decimal separator', 'Decimal separator', '5', '6', '7');
    await expect(args.onChange).toHaveBeenLastCalledWith('1250.56');
    await press('Delete');
    await expect(args.onChange).toHaveBeenLastCalledWith('1250.5');
    // A hardware keyboard, with either separator.
    await userEvent.keyboard('{Backspace}{Backspace},7');
    await expect(args.onChange).toHaveBeenLastCalledWith('1250.7');
    // Holding the key clears the rest.
    await userEvent.pointer({ keys: '[MouseLeft>]', target: c.getByRole('button', { name: 'Delete' }) });
    await waitFor(() => expect(args.onChange).toHaveBeenLastCalledWith(''), { timeout: 3000 });
    await userEvent.pointer({ keys: '[/MouseLeft]' });
  },
};

export const NumberPadWholeInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { maxFractionDigits: 0 },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole('button', { name: 'Decimal separator' })).toBeNull();
    // Without the separator the zero still stands under the eight.
    const left = (name: string) => c.getByRole('button', { name }).getBoundingClientRect().left;
    await expect(left('0')).toBe(left('8'));
  },
};

export const NumberPadLocaleInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn(), locale: 'ru-RU' },
  play: async ({ canvasElement, args }) => {
    const separator = within(canvasElement).getByRole('button', { name: 'Decimal separator' });
    await expect(separator).toHaveTextContent(',');
    await userEvent.click(separator);
    await expect(args.onChange).toHaveBeenLastCalledWith('0.');
  },
};
