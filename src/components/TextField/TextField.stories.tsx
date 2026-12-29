import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from '../Input/Input';
import { Label } from '../Label/Label';
import { TextField, type TextFieldProps } from './TextField';
import { MagnifyingGlass } from 'lucevias';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Forms/Text Field',
  component: TextField,
  args: { label: 'Label', placeholder: 'Placeholder', variant: 'outline', size: 'md', labelPlacement: 'outside' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'underlined'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    labelPlacement: { control: 'inline-radio', options: ['outside', 'inside'] },
  },
  decorators: [
    (Story) => (
      <div className="w-320 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TextField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const search = <MagnifyingGlass aria-hidden />;

const states: TextFieldProps[] = [
  {},
  { description: 'Helper text explains what to enter.', isRequired: true },
  { isInvalid: true, errorMessage: 'This field is required.' },
  { isSuccess: true, successMessage: 'This username is available.', defaultValue: 'aleksey.k' },
  { isDisabled: true, defaultValue: 'Disabled value', description: 'Helper text explains what to enter.' },
  { startContent: search, endContent: search, defaultValue: 'With icon' },
];

export const AllStates: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      {(['outline', 'filled', 'underlined'] as const).flatMap((variant) =>
        states.map((s, i) => <TextField key={variant + i} {...args} variant={variant} {...s} />),
      )}
    </div>
  ),
};

export const InsideLabel: Story = {
  args: { labelPlacement: 'inside', defaultValue: 'Value' },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <TextField key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

export const LabelAndHelperText: Story = {
  render: () => (
    <div className="flex flex-col gap-16">
      <Label size="sm" isRequired>
        Label sm
      </Label>
      <Label isOptional>Label md</Label>
      <TextField label="Label" isRequired isOptional />
      <TextField label="Description" description="8 characters or more." />
      <TextField label="Error" isInvalid errorMessage="Add at least 2 more characters." />
      <TextField label="Success" isSuccess successMessage="This username is available." />
    </div>
  ),
};

/** A value the app has checked: a green border and a message with a check mark. */
export const Success: Story = {
  args: {
    label: 'Username',
    defaultValue: 'aleksey.k',
    isSuccess: true,
    successMessage: 'This username is available.',
  },
};

export const StandaloneInput: Story = {
  render: () => <Input aria-label="Amount" placeholder="Enter amount" />,
};

/** Info icon after the label: a focusable button that opens a tooltip. */
export const WithLabelInfo: Story = {
  args: { label: 'Card number', labelInfo: 'The 16 digits on the front of your card.' },
};

export const TextFieldInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Label' });
    await userEvent.type(input, 'Hello');
    await expect(input).toHaveValue('Hello');
    await expect(args.onChange).toHaveBeenLastCalledWith('Hello');
    await userEvent.clear(input);
    await expect(input).toHaveValue('');
  },
};

export const TextFieldDisabledInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { isDisabled: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox')).toBeDisabled();
  },
};
