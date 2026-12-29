import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { AmountInput } from './AmountInput';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Forms/Amount Input',
  component: AmountInput,
  args: {
    'aria-label': 'Amount',
    prefix: '$',
    defaultValue: '',
    locale: 'en-US',
    maxFractionDigits: 2,
    maxFontSize: 64,
    minFontSize: 24,
  },
  argTypes: { prefix: { control: 'text' }, suffix: { control: 'text' } },
  decorators: [
    (Story) => (
      <div className="w-320">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AmountInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Filled: Story = { args: { defaultValue: '1250.5' } };

export const LongNumberShrinks: Story = { args: { defaultValue: '987654321.99' } };

export const Euros: Story = { args: { prefix: undefined, suffix: '€', locale: 'de-DE', defaultValue: '12500' } };

export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = useState('250');
    return (
      <div className="flex flex-col items-center gap-12">
        <AmountInput {...args} value={value} onChange={setValue} />
        <span className="text-p3 text-tertiary">You send ${value || 0}</span>
      </div>
    );
  },
};

export const AmountInputInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Amount' });
    await userEvent.type(input, '1250.567');
    await expect(args.onChange).toHaveBeenLastCalledWith('1250.56');
    await expect(input).toHaveValue('1,250.56');
  },
};
