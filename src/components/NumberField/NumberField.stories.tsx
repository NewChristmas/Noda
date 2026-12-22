import type { Meta, StoryObj } from '@storybook/react-vite';
import { NumberField } from './NumberField';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Forms/Number Field',
  component: NumberField,
  args: { label: 'Quantity', defaultValue: 2, variant: 'outline', size: 'md', layout: 'split', hideStepper: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'underlined'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    layout: { control: 'inline-radio', options: ['split', 'stacked'] },
    hideStepper: { control: 'boolean' },
    isDisabled: { control: 'boolean' },
    isInvalid: { control: 'boolean' },
    isRequired: { control: 'boolean' },
    isReadOnly: { control: 'boolean' },
    minValue: { control: 'number' },
    maxValue: { control: 'number' },
    step: { control: 'number' },
  },
  decorators: [
    (Story) => (
      <div className="w-280 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NumberField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Steppers: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      <NumberField {...args} label="Split" layout="split" />
      <NumberField {...args} label="Stacked" layout="stacked" />
      <NumberField {...args} label="None" hideStepper />
    </div>
  ),
};

export const AllStates: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      {(['outline', 'filled', 'underlined'] as const).flatMap((variant) =>
        [{}, { isInvalid: true, errorMessage: 'Enter a number from 1 to 10.' }, { isDisabled: true }].map((s, i) => (
          <NumberField key={variant + i} {...args} variant={variant} {...s} />
        )),
      )}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <NumberField key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

export const CurrencyWithUnit: Story = {
  args: {
    label: 'Amount',
    defaultValue: 12500,
    hideStepper: true,
    unit: '₽',
    formatOptions: { maximumFractionDigits: 0 },
    description: 'Thousands are separated as you type.',
  },
};

export const MinMax: Story = {
  args: { label: 'Guests', defaultValue: 1, minValue: 1, maxValue: 4, description: '1 to 4 guests.' },
};

export const NumberFieldInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const input = c.getByRole('textbox', { name: 'Quantity' });
    await userEvent.click(c.getByRole('button', { name: /Increase/ }));
    await expect(input).toHaveValue('3');
    await expect(args.onChange).toHaveBeenLastCalledWith(3);
    await userEvent.click(c.getByRole('button', { name: /Decrease/ }));
    await userEvent.click(c.getByRole('button', { name: /Decrease/ }));
    await expect(input).toHaveValue('1');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowUp}');
    await expect(input).toHaveValue('2');
  },
};
