import type { Meta, StoryObj } from '@storybook/react-vite';
import { ColorField } from './ColorField';

const meta = {
  title: 'Color/Color Field',
  component: ColorField,
  args: { label: 'Brand color', defaultValue: '#0A6CD6', description: 'Hex, 6 digits', variant: 'outline', size: 'md', isRequired: false, isInvalid: false, isDisabled: false, errorMessage: 'Enter 6 hex digits' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'underlined'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    startContent: { control: false },
  },
} satisfies Meta<typeof ColorField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Empty: Story = { args: { defaultValue: undefined } };
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-16">
      {(['sm', 'md', 'lg'] as const).map((s) => (
        <ColorField key={s} {...args} size={s} />
      ))}
    </div>
  ),
};
export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-col gap-16">
      {(['outline', 'filled', 'underlined'] as const).map((v) => (
        <ColorField key={v} {...args} variant={v} />
      ))}
    </div>
  ),
};
export const Invalid: Story = { args: { isInvalid: true, defaultValue: undefined } };
export const Disabled: Story = { args: { isDisabled: true } };
export const NoSwatch: Story = { args: { startContent: null } };
