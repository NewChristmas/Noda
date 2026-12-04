import type { Meta, StoryObj } from '@storybook/react-vite';
import { Radio, RadioGroup, type RadioSize } from './Radio';

const meta = {
  title: 'Forms/Radio',
  component: RadioGroup,
  args: { label: 'Payment period', description: 'You can change it later.', defaultValue: 'monthly', orientation: 'vertical' },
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
            <RadioGroup key={`${size}${sel}${j}`} aria-label="state" defaultValue={sel === 'selected' ? 'a' : undefined} {...state}>
              <Radio value="a" size={size}>Label</Radio>
            </RadioGroup>
          )),
        ),
      )}
    </div>
  ),
};

export const Invalid: Story = { args: { isInvalid: true, errorMessage: 'Choose a period.' } };

export const Horizontal: Story = { args: { orientation: 'horizontal' } };
