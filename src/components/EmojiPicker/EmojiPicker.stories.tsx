import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { EmojiPicker, type EmojiData } from './EmojiPicker';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';

const meta = {
  title: 'Selection/Emoji Picker',
  component: EmojiPicker,
  args: { size: 'md', isDisabled: false },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    isOpen: { control: 'boolean' },
    isDisabled: { control: 'boolean' },
    defaultSkinTone: {
      control: 'select',
      options: ['default', 'light', 'medium-light', 'medium', 'medium-dark', 'dark'],
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-320 items-start p-24">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 560 } } },
} satisfies Meta<typeof EmojiPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Open: Story = { args: { defaultOpen: true } };
export const Chosen: Story = { args: { defaultValue: '🎉' } };
export const Small: Story = { args: { defaultOpen: true, size: 'sm' } };
export const Large: Story = {
  args: { defaultOpen: true, size: 'lg' },
  parameters: { docs: { story: { inline: false, iframeHeight: 680 } } },
};
export const Disabled: Story = { args: { isDisabled: true } };
export const RecentlyUsed: Story = { args: { defaultOpen: true, recent: ['👍', '🎉', '❤️'] } };

/** Figma "Panel State" empty: type a query with no match. */
export const EmptySearch: Story = {
  render: (args) => <EmojiPicker.Panel {...args} defaultQuery="pancake tower" />,
  parameters: { docs: { story: { inline: true } } },
};

/** The panel alone, for a composer. */
export const Inline: Story = {
  render: (args) => {
    const [text, setText] = useState('');
    return (
      <div className="flex flex-col gap-12">
        <p className="text-p2 text-secondary">Message: {text || '…'}</p>
        <EmojiPicker.Panel {...args} onChange={(e) => setText((t) => t + e)} />
      </div>
    );
  },
  parameters: { docs: { story: { inline: true } } },
};

const custom: EmojiData[] = [
  { emoji: '🧡', name: 'orange heart', category: 'brand' },
  { emoji: '🧪', name: 'test tube', category: 'brand' },
  { emoji: '🛠️', name: 'hammer and wrench', category: 'brand', keywords: ['tools'] },
];

/** Your own data and categories through `emojis` and `categories`. */
export const CustomData: Story = {
  args: { defaultOpen: true, emojis: custom, categories: [{ id: 'brand', label: 'Brand', icon: '🧡' }] },
};

export const Controlled: Story = {
  render: (args) => {
    const [value, setValue] = useState<string | null>(null);
    return (
      <div className="flex items-center gap-12">
        <EmojiPicker {...args} value={value} onChange={setValue} />
        <span className="text-p2 text-secondary">{value ?? 'Nothing chosen'}</span>
      </div>
    );
  },
};

export const EmojiPickerInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Choose emoji' });
    await userEvent.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: 'Emoji picker' });
    await userEvent.type(within(dialog).getByRole('searchbox', { name: 'Search emoji' }), 'rocket');
    const option = await within(dialog).findByRole('option', { name: /rocket/i });
    await userEvent.click(option);
    await expect(args.onChange).toHaveBeenCalledWith('🚀', expect.objectContaining({ category: 'travel' }));
    await waitFor(() => expect(within(canvasElement).getByRole('button', { name: /current: 🚀/ })).toBeInTheDocument());
  },
};
