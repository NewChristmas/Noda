import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextArea, type TextAreaProps } from './TextArea';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Forms/Text Area',
  component: TextArea,
  args: {
    label: 'Comment',
    labelPlacement: 'outside',
    placeholder: 'What is this payment for?',
    variant: 'outline',
    size: 'md',
    isRequired: false,
    maxLength: 500,
    resize: true,
    description: '',
  },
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
} satisfies Meta<typeof TextArea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const states: TextAreaProps[] = [
  {},
  { description: 'The recipient sees this comment.', isRequired: true },
  { isInvalid: true, errorMessage: 'Add a comment for the accountant.' },
  { isDisabled: true, defaultValue: 'Rent for December' },
];

export const AllStates: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      {(['outline', 'filled', 'underlined'] as const).flatMap((variant) =>
        states.map((s, i) => <TextArea key={variant + i} {...args} variant={variant} {...s} />),
      )}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <TextArea key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

const long = [
  'I moved my salary here in March and have used the app every day since.',
  'Transfers arrive in a minute, even on weekends.',
  'The spending chart helped me find three subscriptions I had forgotten about.',
  'I would like to see cashback for the month on the home screen.',
  'The card design is great, people ask about it in shops.',
  'Support answered in the chat within five minutes.',
].join('\n');

/** Long value: minimal scrollbar 4px from the right edge, resize handle in the bottom-right corner. */
export const WithScrollAndCounter: Story = {
  args: { defaultValue: long, maxLength: 1000, description: 'The support team reads every review.' },
};

export const InsideLabel: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      {(['md', 'lg'] as const).map((size) => (
        <TextArea key={size} {...args} size={size} labelPlacement="inside" isRequired />
      ))}
    </div>
  ),
};

export const WithoutResizeHandle: Story = { args: { resize: false } };

export const MinRows: Story = { args: { minRows: 4 } };

/** Starts at the size's min height, grows with the text up to `maxHeight`, then scrolls. */
export const AutoGrow: Story = {
  args: {
    autoGrow: true,
    maxHeight: 240,
    resize: true,
    defaultValue: 'Rent for December, the flat on Riverside Avenue.',
    description: 'Grows up to 240 px, then scrolls.',
  },
};

export const WithLabelInfo: Story = { args: { labelInfo: 'Visible to the support team only.' } };

export const TextAreaInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const area = within(canvasElement).getByRole('textbox', { name: 'Comment' });
    await userEvent.type(area, 'First line{Enter}Second');
    await expect(area).toHaveValue('First line\nSecond');
    await expect(args.onChange).toHaveBeenLastCalledWith('First line\nSecond');
  },
};
