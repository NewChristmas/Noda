import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { EmojiPicker, type EmojiData } from './EmojiPicker';

const categories = Array.from({ length: 16 }, (_, i) => ({ id: String(i), label: `Category ${i + 1}`, icon: '🧪' }));
const emojis: EmojiData[] = categories.map((c) => ({ emoji: '🧪', name: `${c.label} test tube`, category: c.id }));

const meta = { title: 'Selection/Emoji Picker', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  // Several panels stand on one page here, each with its own search.
  parameters: { a11y: { config: { rules: [{ id: 'landmark-unique', enabled: false }] } } },
  render: () => (
    <Edge>
      <EmojiPicker.Panel size="sm" defaultQuery={long.word + long.word} />
      <EmojiPicker.Panel emojis={[]} categories={[]} />
      <EmojiPicker.Panel size="sm" emojis={emojis} categories={categories} />
      <EmojiPicker defaultValue="👨‍👩‍👧‍👦" size="sm" />
    </Edge>
  ),
  play: fits,
};

/** The large panel on a small phone. */
export const OpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <EmojiPicker defaultOpen size="lg" />
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};
