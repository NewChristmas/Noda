import type { Meta, StoryObj } from '@storybook/react-vite';
import { Radio, RadioGroup, type RadioSize } from './Radio';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Forms/Radio',
  component: RadioGroup,
  args: {
    label: 'Payment period',
    description: 'You can change it later.',
    defaultValue: 'monthly',
    orientation: 'vertical',
  },
  argTypes: { orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] } },
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="monthly">Monthly</Radio>
      <Radio value="yearly">Yearly</Radio>
      <Radio value="once">Once</Radio>
    </RadioGroup>
  ),
} satisfies Meta<typeof RadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllStates: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(3,auto)] items-start gap-24">
      {(['sm', 'md'] as RadioSize[]).flatMap((size) =>
        ['unselected', 'selected'].flatMap((sel) =>
          [{}, { isInvalid: true }, { isDisabled: true }].map((state, j) => (
            <RadioGroup
              key={`${size}${sel}${j}`}
              aria-label="state"
              defaultValue={sel === 'selected' ? 'a' : undefined}
              {...state}
            >
              <Radio value="a" size={size}>
                Monthly
              </Radio>
            </RadioGroup>
          )),
        ),
      )}
    </div>
  ),
};

export const Invalid: Story = { args: { isInvalid: true, errorMessage: 'Choose a period.' } };

export const Horizontal: Story = { args: { orientation: 'horizontal' } };

export const RadioInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const radios = c.getAllByRole('radio');
    await expect(c.getByRole('radio', { checked: true })).toBe(radios[0]);
    await userEvent.click(radios[1]);
    await expect(radios[1]).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{ArrowDown}');
    await expect(c.getByRole('radio', { checked: true })).not.toBe(radios[1]);
  },
};
