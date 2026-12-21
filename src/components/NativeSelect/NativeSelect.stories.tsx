import type { Meta, StoryObj } from '@storybook/react-vite';
import { Globe } from 'lucevias';
import { NativeSelect } from './NativeSelect';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Selection/Native Select',
  component: NativeSelect,
  args: { label: 'Country', variant: 'outline', size: 'md', defaultValue: 'ru' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'underlined'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    children: { control: false },
    startContent: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-320 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NativeSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

const options = (
  <>
    <option value="ru">Russia</option>
    <option value="kz">Kazakhstan</option>
    <option value="am">Armenia</option>
  </>
);

export const Playground: Story = { render: (args) => <NativeSelect {...args}>{options}</NativeSelect> };
export const Filled: Story = {
  args: { variant: 'filled' },
  render: (args) => <NativeSelect {...args}>{options}</NativeSelect>,
};
export const Underlined: Story = {
  args: { variant: 'underlined' },
  render: (args) => <NativeSelect {...args}>{options}</NativeSelect>,
};
export const Small: Story = {
  args: { size: 'sm' },
  render: (args) => <NativeSelect {...args}>{options}</NativeSelect>,
};
export const Large: Story = {
  args: { size: 'lg' },
  render: (args) => <NativeSelect {...args}>{options}</NativeSelect>,
};
export const StartIcon: Story = {
  args: { startContent: <Globe /> },
  render: (args) => <NativeSelect {...args}>{options}</NativeSelect>,
};
export const Required: Story = {
  args: { isRequired: true, description: 'Used for tax purposes.' },
  render: (args) => <NativeSelect {...args}>{options}</NativeSelect>,
};
export const Disabled: Story = {
  args: { isDisabled: true },
  render: (args) => <NativeSelect {...args}>{options}</NativeSelect>,
};
export const Invalid: Story = {
  args: { isInvalid: true, errorMessage: 'Choose a country.' },
  render: (args) => <NativeSelect {...args}>{options}</NativeSelect>,
};

export const NativeSelectInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  render: (args) => <NativeSelect {...args}>{options}</NativeSelect>,
  play: async ({ canvasElement, args }) => {
    const select = within(canvasElement).getByRole('combobox', { name: 'Country' });
    await expect(select).toHaveValue('ru');
    await userEvent.selectOptions(select, 'am');
    await expect(select).toHaveValue('am');
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};
