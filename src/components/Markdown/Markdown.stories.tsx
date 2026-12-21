import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { Markdown } from './Markdown';

const answer = `#### Streaming chat in React

Use the \`useChat\` hook to stream tokens from the server. Each update re-renders only the block that changed, so long answers stay **fast**.

##### Steps

1. Install the SDK and add an API route.
2. Call \`useChat\` in the client component.
3. Render messages inside the conversation.

- Streams partial markdown safely
- Keeps code blocks highlighted
- Works with any model provider

> Tip: keep responses under 4,000 tokens for the best latency.

\`\`\`tsx
import { useChat } from "ai/react";

export function Chat() {
  // stream the assistant reply
  const { messages, input } = useChat();
  return <Conversation messages={messages} />;
}
\`\`\`

The hook also exposes [the full reference](https://sdk.vercel.ai/docs) and a *status* flag.`;

const meta = {
  title: 'AI/Markdown',
  component: Markdown,
  args: { children: answer, streaming: false },
  argTypes: { streaming: { control: 'boolean' } },
  decorators: [
    (Story) => (
      <div className="w-560 max-w-full">
        <Story />
      </div>
    ),
  ],
  // Fenced code highlights asynchronously: snapshots wait for it.
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('[data-highlighted]')).not.toBeNull(), { timeout: 5000 });
  },
} satisfies Meta<typeof Markdown>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Compact, fully visible version for the docs Hero. */
export const Preview: Story = {
  args: {
    children:
      '#### Streaming chat\n\nUse the `useChat` hook to stream tokens from the server.\n\n- Streams partial markdown safely\n- Works with any model provider\n\n> Tip: keep answers short.',
  },
  play: async () => {},
};

/** Cut mid-token on purpose: the unclosed fence, bold and link are repaired before render. */
export const Streaming: Story = {
  args: { streaming: true, children: `${answer.slice(0, answer.indexOf('const { messages'))}const { messages` },
};

export const StreamingInline: Story = {
  args: { streaming: true, children: 'The hook is **really fast and `useCh' },
  play: async () => {},
};

export const Table: Story = {
  args: {
    children: '| Model | Context | Streaming |\n| --- | --- | :---: |\n| Small | 32k | yes |\n| Large | 200k | yes |',
  },
  play: async () => {},
};

export const TaskList: Story = {
  args: { children: '- [x] Install the SDK\n- [x] Add an API route\n- [ ] Render messages' },
  play: async () => {},
};

export const RawHtmlIsText: Story = {
  args: { children: 'Raw <script>alert(1)</script> html is never rendered.' },
  play: async () => {},
};
