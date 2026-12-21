import type { Meta, StoryObj } from '@storybook/react-vite';
import { NumberStepper } from './NumberStepper';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Forms/Number Stepper',
  component: NumberStepper,
  args: { 'aria-label': 'Quantity', defaultValue: 2, minValue: 0, variant: 'secondary', size: 'md', isReversed: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['secondary', 'bordered'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    isReversed: { control: 'boolean' },
    isDisabled: { control: 'boolean' },
    minValue: { control: 'number' },
    maxValue: { control: 'number' },
    step: { control: 'number' },
  },
} satisfies Meta<typeof NumberStepper>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const VariantsAndSizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-16">
      {(['secondary', 'bordered'] as const).map((variant) => (
        <div key={variant} className="flex items-center gap-24">
          {(['sm', 'md', 'lg'] as const).map((size) => (
            <NumberStepper key={size} {...args} aria-label={`${variant} ${size}`} variant={variant} size={size} />
          ))}
        </div>
      ))}
    </div>
  ),
};

export const States: Story = {
  render: (args) => (
    <div className="flex items-center gap-24">
      <NumberStepper {...args} aria-label="Default" />
      <NumberStepper {...args} aria-label="At minimum" defaultValue={0} />
      <NumberStepper {...args} aria-label="Disabled" isDisabled />
      <NumberStepper {...args} aria-label="Reversed" isReversed />
    </div>
  ),
};

export const WithLabel: Story = {
  args: {
    'aria-label': undefined,
    label: 'Guests',
    description: 'Up to 8 guests.',
    variant: 'bordered',
    maxValue: 8,
    defaultValue: 2,
  },
};

/** Above 99 the value box shows “99+”. */
export const Capped: Story = { args: { defaultValue: 100 } };

export const NumberStepperInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const decrease = c.getByRole('button', { name: /Decrease/ });
    await userEvent.click(c.getByRole('button', { name: /Increase/ }));
    await expect(args.onChange).toHaveBeenLastCalledWith(3);
    await userEvent.click(decrease);
    await userEvent.click(decrease);
    await userEvent.click(decrease);
    await expect(args.onChange).toHaveBeenLastCalledWith(0);
    await expect(decrease).toBeDisabled();
  },
};
