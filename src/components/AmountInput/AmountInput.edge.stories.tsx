import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Edge, fits } from '../../../.storybook/edge';
import { AmountInput } from './AmountInput';

const meta = { title: 'Forms/Amount Input', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <AmountInput aria-label="Empty" locale="en-US" prefix="$" />
      <AmountInput aria-label="Longest amount" locale="en-US" prefix="$" defaultValue="999999999999.99" />
      <AmountInput
        aria-label="Longer than the field"
        locale="en-US"
        prefix="$"
        defaultValue="123456789012345678901234.56"
      />
      <AmountInput aria-label="Long unit" locale="en-US" defaultValue="1250000" suffix="Norwegian kroner" />
      <AmountInput
        aria-label="From the start"
        locale="en-US"
        align="start"
        prefix="$"
        defaultValue="123456789012345678901234.56"
      />
      <AmountInput aria-label="Whole numbers" locale="en-US" maxFractionDigits={0} defaultValue="0" />
      <div className="w-120">
        <AmountInput aria-label="Narrow" locale="en-US" prefix="$" defaultValue="48250.75" />
      </div>
    </Edge>
  ),
};

/** A value that grows from outside, as with a Number Pad: the last digit stays in view. */
export const GrowingAmountInteraction: StoryObj<typeof meta> = {
  render: function Render() {
    const [value, setValue] = useState('123456789012345678');
    return (
      <Edge>
        <AmountInput aria-label="Amount" locale="en-US" inputMode="none" value={value} onChange={setValue} />
        <button type="button" className="min-h-24 text-p2 text-primary" onClick={() => setValue((v) => `${v}9`)}>
          Add a digit
        </button>
      </Edge>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Amount' });
    const frame = canvasElement.querySelector('[data-edge-frame]') as HTMLElement;
    const left = () => input.getBoundingClientRect().left - frame.getBoundingClientRect().left;
    const right = () => input.getBoundingClientRect().right - frame.getBoundingClientRect().right;
    // At first the start is in view: it tells how large the amount is.
    await waitFor(() => expect(Math.abs(left())).toBeLessThan(4));
    await userEvent.click(canvas.getByRole('button', { name: 'Add a digit' }));
    await expect(input).toHaveValue('1,234,567,890,123,456,789');
    await waitFor(() => expect(Math.abs(right())).toBeLessThan(6));
  },
};

/** Typing and deleting in the middle: the caret stays next to the digit, also when a separator moves. */
export const CaretInteraction: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <AmountInput aria-label="Amount" locale="en-US" defaultValue="12345.67" />
    </Edge>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole<HTMLInputElement>('textbox', { name: 'Amount' });
    await expect(input).toHaveValue('12,345.67');
    await userEvent.type(input, '89', { initialSelectionStart: 2, initialSelectionEnd: 2 });
    await expect(input).toHaveValue('1,289,345.67');
    await expect(input.selectionStart).toBe(5);
    await userEvent.keyboard('{Backspace}{Backspace}');
    await expect(input).toHaveValue('12,345.67');
    await expect(input.selectionStart).toBe(2);
    // Deleting a separator steps over it.
    await userEvent.type(input, '{Backspace}', { initialSelectionStart: 3, initialSelectionEnd: 3 });
    await expect(input).toHaveValue('12,345.67');
    await expect(input.selectionStart).toBe(2);
    // A third digit of the fraction is dropped.
    await userEvent.type(input, '5', { initialSelectionStart: 9, initialSelectionEnd: 9 });
    await expect(input).toHaveValue('12,345.67');
    await expect(input.selectionStart).toBe(9);
    await userEvent.clear(input);
    await userEvent.type(input, '.5');
    await expect(input).toHaveValue('0.5');
    await expect(input.selectionStart).toBe(3);
  },
};
