import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { opened } from '../../../.storybook/opened';
import {
  Context,
  ContextContent,
  ContextContentBody,
  ContextContentFooter,
  ContextTrigger,
  type ContextPart,
} from './Context';

const parts: ContextPart[] = [
  { name: 'Files', tokens: 64_200 },
  { name: 'Chat', tokens: 41_800 },
  { name: 'Tools', tokens: 18_400 },
  { name: 'Instructions', tokens: 6_100 },
];

const meta = {
  title: 'AI/Context',
  component: Context,
  args: { usedTokens: 16_000, maxTokens: 200_000, children: null },
  argTypes: {
    usedTokens: { control: { type: 'number', min: 0 } },
    maxTokens: { control: { type: 'number', min: 1 } },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-240 items-start justify-center p-32">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 280 } } },
} satisfies Meta<typeof Context>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Context {...args}>
      <ContextTrigger />
      <ContextContent />
    </Context>
  ),
};

/** Open on render, for docs and visual tests. */
export const Open: Story = {
  render: (args) => (
    <Context {...args} defaultOpen>
      <ContextTrigger />
      <ContextContent />
    </Context>
  ),
};

export const WithUsage: Story = {
  render: (args) => (
    <Context
      {...args}
      defaultOpen
      usage={{ inputTokens: 11_200, outputTokens: 3_100, reasoningTokens: 1_200, cachedInputTokens: 500 }}
      modelId="claude-sonnet-5-5"
    >
      <ContextTrigger />
      <ContextContent>
        <ContextContentBody />
        <ContextContentFooter />
      </ContextContent>
    </Context>
  ),
};

export const Ghost: Story = {
  render: (args) => (
    <Context {...args} usedTokens={150_000}>
      <ContextTrigger variant="ghost" />
      <ContextContent />
    </Context>
  ),
};

/** What fills the window, where it is compacted by itself, and a button to compact it now. */
export const Parts: Story = {
  args: { usedTokens: 130_500, compactAt: 160_000 },
  render: function Render(args) {
    const [compacted, setCompacted] = useState(false);
    const [isCompacting, setIsCompacting] = useState(false);
    const shown = compacted ? parts.map((p) => (p.name === 'Chat' ? { ...p, tokens: 5_200 } : p)) : parts;
    return (
      <Context
        {...args}
        defaultOpen
        usedTokens={compacted ? 93_900 : args.usedTokens}
        parts={shown}
        isCompacting={isCompacting}
        onCompact={() => {
          setIsCompacting(true);
          setTimeout(() => {
            setIsCompacting(false);
            setCompacted(true);
          }, 1500);
        }}
      >
        <ContextTrigger />
        <ContextContent />
      </Context>
    );
  },
  parameters: { docs: { story: { inline: false, iframeHeight: 400 } } },
};

export const PartsInteraction: Story = {
  ...Parts,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const card = within(await opened('dialog', 'Context'));
    const names = () => card.getAllByRole('listitem').map((row) => row.textContent);
    await expect(card.getByRole('group', { name: '65% of the context window' })).toBeVisible();
    await expect(names()).toEqual(['Files 64.2k 32%', 'Chat 41.8k 21%', 'Tools 18.4k 9%', 'Instructions 6.1k 3%']);
    await expect(card.getByText('Compacts at 160k')).toBeVisible();

    // The button is reached with the keyboard, though the card is not a dialog with its own focus.
    await userEvent.tab();
    await expect(within(canvasElement).getByRole('button', { name: '65% context' })).toHaveFocus();
    await userEvent.tab();
    await expect(card.getByRole('button', { name: 'Compact' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(names()[1]).toBe('Chat 5.2k 3%'), { timeout: 4000 });
    await expect(screen.getByRole('button', { name: '47% context', hidden: true })).toBeInTheDocument();
  },
};
