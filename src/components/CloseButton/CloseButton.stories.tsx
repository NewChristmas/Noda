import type { Meta, StoryObj } from '@storybook/react-vite';
import { CloseButton, type CloseButtonSize } from './CloseButton';

const meta = {
  title: 'Buttons/Close Button',
  component: CloseButton,
  args: { size: 'md', 'aria-label': 'Close' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof CloseButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllSizes: Story = {
  render: () => (
    <div className="flex items-center gap-16">
      {(['sm', 'md', 'lg'] as CloseButtonSize[]).map((size) => (
        <CloseButton key={size} size={size} aria-label="Close" />
      ))}
      <CloseButton isDisabled aria-label="Close" />
    </div>
  ),
};

export const Disabled: Story = { args: { isDisabled: true } };
