import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { EmojiReactionButton } from './EmojiReactionButton';

const meta = { title: 'Buttons/Emoji Reaction Button', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="flex flex-wrap gap-8">
          <EmojiReactionButton size={size} emoji="👍" aria-label="Like" />
          <EmojiReactionButton size={size} emoji="🎉" count={0} aria-label="Party, 0" />
          <EmojiReactionButton size={size} emoji="👨‍👩‍👧‍👦" count={7} defaultSelected aria-label="Family, 7" />
          <EmojiReactionButton size={size} emoji="❤️" count={1_234_567} isReadOnly aria-label="Love, 1,234,567" />
        </div>
      ))}
    </Edge>
  ),
};
