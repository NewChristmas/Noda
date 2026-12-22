import type { Meta, StoryObj } from '@storybook/react-vite';
import { MagnifyingGlass } from 'lucevias';
import { InputGroup } from './InputGroup';

const meta = {
  title: 'Forms/Input Group',
  component: InputGroup,
  args: { label: 'Website', placeholder: 'mybank', variant: 'outline', size: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'underlined'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    isDisabled: { control: 'boolean' },
    isInvalid: { control: 'boolean' },
    isRequired: { control: 'boolean' },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 360 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof InputGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <InputGroup {...args}>
      <InputGroup.Prefix>https://</InputGroup.Prefix>
      <InputGroup.Suffix>.com</InputGroup.Suffix>
    </InputGroup>
  ),
};

export const AllStates: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      {(['outline', 'filled', 'underlined'] as const).flatMap((variant) =>
        [
          {},
          { isInvalid: true, errorMessage: 'Enter a valid address.' },
          { isDisabled: true, defaultValue: 'mybank' },
        ].map((s, i) => (
          <InputGroup key={variant + i} {...args} variant={variant} {...s}>
            <InputGroup.Prefix>https://</InputGroup.Prefix>
            <InputGroup.Suffix>.com</InputGroup.Suffix>
          </InputGroup>
        )),
      )}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <InputGroup key={size} {...args} size={size}>
          <InputGroup.Prefix>https://</InputGroup.Prefix>
          <InputGroup.Suffix>.com</InputGroup.Suffix>
        </InputGroup>
      ))}
    </div>
  ),
};

export const AddonTypes: Story = {
  render: () => (
    <div className="flex flex-col gap-24">
      <InputGroup label="Rate" placeholder="7.5" description="Annual percentage.">
        <InputGroup.Suffix>%</InputGroup.Suffix>
      </InputGroup>
      <InputGroup label="Location" placeholder="City">
        <InputGroup.Prefix type="icon">
          <MagnifyingGlass aria-hidden />
        </InputGroup.Prefix>
      </InputGroup>
      <InputGroup label="Amount" placeholder="12 500">
        <InputGroup.Prefix type="select" aria-label="Currency" defaultValue="RUB">
          <option>RUB</option>
          <option>USD</option>
        </InputGroup.Prefix>
      </InputGroup>
      <InputGroup label="Promo code" placeholder="Enter code">
        <InputGroup.Suffix type="button" onPress={() => {}}>
          Apply
        </InputGroup.Suffix>
      </InputGroup>
    </div>
  ),
};
