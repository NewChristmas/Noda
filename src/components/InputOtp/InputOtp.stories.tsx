import type { Meta, StoryObj } from '@storybook/react-vite';
import { InputOtp } from './InputOtp';

const meta = {
  title: 'Forms/Input OTP',
  component: InputOtp,
  args: { maxLength: 6, size: 'md', description: 'Code sent to +7 ••• ••• 12 34' },
  argTypes: {
    maxLength: { control: 'inline-radio', options: [4, 6] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    isDisabled: { control: 'boolean' },
    isInvalid: { control: 'boolean' },
  },
} satisfies Meta<typeof InputOtp>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const FourDigits: Story = { args: { maxLength: 4, defaultValue: '12' } };

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <InputOtp key={size} {...args} aria-label={`Code ${size}`} size={size} defaultValue="123" />
      ))}
    </div>
  ),
};

export const Invalid: Story = {
  args: { defaultValue: '123456', isInvalid: true, description: undefined, errorMessage: 'The code is wrong. Check it and try again.' },
};

export const Disabled: Story = { args: { defaultValue: '1234', isDisabled: true } };
