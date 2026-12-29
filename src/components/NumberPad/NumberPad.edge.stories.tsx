import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { AmountInput } from '../AmountInput/AmountInput';
import { NumberPad } from './NumberPad';

const meta = { title: 'Forms/Number Pad', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <AmountInput aria-label="Longest amount" prefix="$" locale="en-US" inputMode="none" value="999999999.99" />
      <NumberPad aria-label="Longest amount" locale="en-US" value="999999999.99" />
      <div className="w-160">
        <NumberPad aria-label="Narrow" locale="en-US" variant="filled" />
      </div>
      <NumberPad
        aria-label="Disabled, whole numbers"
        locale="en-US"
        maxFractionDigits={0}
        isDisabled
        variant="filled"
      />
    </Edge>
  ),
};
