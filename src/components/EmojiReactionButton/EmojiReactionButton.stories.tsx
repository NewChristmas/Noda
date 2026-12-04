import type { Meta, StoryObj } from '@storybook/react-vite';
import { EmojiReactionButton } from './EmojiReactionButton';

const meta = {
  title: 'Buttons/Emoji Reaction Button',
  component: EmojiReactionButton,
  args: { emoji: '👍', count: 12, 'aria-label': 'Thumbs up, 12 reactions', size: 'md', isSelected: undefined, isReadOnly: false, isDisabled: false },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    isSelected: { control: 'boolean' },
    isReadOnly: { control: 'boolean' },
    isDisabled: { control: 'boolean' },
    count: { control: 'number' },
  },
} satisfies Meta<typeof EmojiReactionButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllSizes: Story = {
  render: (args) => (
    <div className="grid grid-cols-[repeat(4,auto)] items-center justify-start gap-16">
      {(['sm', 'md', 'lg'] as const).flatMap((size) => [
        <EmojiReactionButton key={size + 1} {...args} size={size} />,
        <EmojiReactionButton key={size + 2} {...args} size={size} defaultSelected />,
        <EmojiReactionButton key={size + 3} {...args} size={size} isReadOnly />,
        <EmojiReactionButton key={size + 4} {...args} size={size} isDisabled />,
      ])}
    </div>
  ),
};

export const Selected: Story = { args: { isSelected: true } };
export const ReadOnly: Story = { args: { isReadOnly: true } };
export const Disabled: Story = { args: { isDisabled: true } };
export const WithoutCount: Story = { args: { count: undefined, 'aria-label': 'Thumbs up' } };
