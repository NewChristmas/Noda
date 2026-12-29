import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Globe, Microphone, Paperclip, MagnifyingGlass, ChartBar, Code, FileText } from 'lucevias';
import { Avatar } from '../Avatar/Avatar';
import { ChatTool } from '../ChatTool/ChatTool';
import { ChainOfThought, ChainOfThoughtStep } from '../ChainOfThought/ChainOfThought';
import { ChatAttachment, ChatAttachmentGroup } from '../ChatAttachment/ChatAttachment';
import { ChatMessage } from '../ChatMessage/ChatMessage';
import { ChatMessageActions } from '../ChatMessageActions/ChatMessageActions';
import { ChatSources } from '../ChatSource/ChatSource';
import { Markdown } from '../Markdown/Markdown';
import { PromptInput } from '../PromptInput/PromptInput';
import { PromptSuggestion } from '../PromptSuggestion/PromptSuggestion';
import { ChatConversation } from './ChatConversation';

const sources = [
  { title: 'tailwindcss.com' },
  { title: 'github.com' },
  { title: 'react.dev' },
  { title: 'developer.mozilla.org' },
];
const answer =
  'Use a streaming route on the server and the `useChat` hook on the client. Tokens arrive as they are generated, and the conversation scrolls to keep the latest line in view.';
const maya = <Avatar size={32} name="Aleksey Kolesnikov" color="blue" />;

const composer = (value = '') => (
  <PromptInput defaultValue={value}>
    <PromptInput.Action icon={<Paperclip aria-hidden />} aria-label="Attach file" />
    <PromptInput.Action icon={<MagnifyingGlass aria-hidden />} aria-label="Search the web" />
    <PromptInput.Action icon={null} label="Model" aria-label="Choose model" />
    <PromptInput.Action end icon={<Microphone aria-hidden />} aria-label="Voice input" />
    <PromptInput.Footer>AI can make mistakes. Check important info.</PromptInput.Footer>
  </PromptInput>
);

const userActions = <ChatMessageActions variant="minimal" showRetry={false} />;
const turns = (extra?: 'thinking' | 'streaming') => (
  <>
    <ChatMessage.System>Today, 10:40 · New conversation</ChatMessage.System>
    <ChatMessage role="user" avatar={maya} actions={userActions} actionsOnHover={false}>
      How do I stream responses from the API into a React chat?
    </ChatMessage>
    <ChatMessage actions={<ChatMessageActions />} sources={<ChatSources sources={sources} />}>
      <ChainOfThought title="Researched in 2 steps" className="mb-8">
        <ChainOfThoughtStep title="Understood the question" description="Streaming responses into a React chat UI" />
        <ChainOfThoughtStep title="Searched the docs" description="4 sources" />
      </ChainOfThought>
      <ChatTool
        toolName="searchDocs"
        defaultExpanded={false}
        input={'{ "query": "streaming responses" }'}
        className="mb-12"
      />
      <Markdown>{answer}</Markdown>
    </ChatMessage>
    <ChatMessage
      role="user"
      avatar={maya}
      attachments={
        <ChatAttachmentGroup className="justify-end">
          <ChatAttachment mediaType="document" name="brief.pdf" size="PDF · 824 KB" isPdf />
        </ChatAttachmentGroup>
      }
      actions={userActions}
      actionsOnHover={false}
    >
      Can you compare the screenshot with the brief and list what is missing?
    </ChatMessage>
    {extra === 'thinking' && <ChatMessage isLoading />}
    {extra === 'streaming' && (
      <ChatMessage isStreaming>
        <Markdown streaming>
          {'Compare the Q3 brief with the screenshot and list what is missing from the onb'}
        </Markdown>
      </ChatMessage>
    )}
  </>
);

const meta = {
  title: 'AI/Chat Conversation',
  component: ChatConversation,
  parameters: { layout: 'padded' },
  args: { composer: composer() },
  argTypes: {
    showScrollButton: { control: 'inline-radio', options: [undefined, true, false] },
    composer: { control: false },
    empty: { control: false },
    children: { control: false },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        style={{ width: 760, maxWidth: '100%', height: parameters.frameHeight ?? 760 }}
        className="flex flex-col [&>*]:h-full"
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatConversation>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { children: turns('thinking'), isStreaming: true } };

/** Compact, fully visible version for the docs Hero. */
export const Preview: Story = {
  parameters: { frameHeight: 300 },
  args: {
    composer: (
      <PromptInput>
        <PromptInput.Action end icon={<Microphone aria-hidden />} aria-label="Voice input" />
      </PromptInput>
    ),
    children: (
      <>
        <ChatMessage role="user" avatar={maya}>
          How do I stream replies?
        </ChatMessage>
        <ChatMessage>Use a streaming route and the useChat hook.</ChatMessage>
      </>
    ),
  },
};

export const Default: Story = { args: { children: turns() } };

/** Scrolled up: the jump-to-latest button is visible. Pressing it returns to the latest turn. */
export const Scrolled: Story = {
  args: { children: turns('thinking'), initialScroll: 'top' },
  decorators: [
    (Story) => (
      <div style={{ width: 760, height: 560 }} className="flex flex-col [&>*]:h-full">
        <Story />
      </div>
    ),
  ],
};

export const ScrollToLatest: Story = {
  ...Scrolled,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const scroller = canvasElement.querySelector<HTMLElement>('[data-chat-scroller]')!;
    await waitFor(() => expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight));
    await userEvent.click(await c.findByRole('button', { name: 'Scroll to latest' }));
    await waitFor(() => expect(scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight).toBeLessThan(25));
    await waitFor(() => expect(c.queryByRole('button', { name: 'Scroll to latest' })).toBeNull());
  },
};

export const Empty: Story = {
  args: {
    isEmpty: true,
    empty: (
      <PromptSuggestion layout="chips">
        <PromptSuggestion.Header title="What can I help with?" description="Pick a starter or type your own prompt." />
        <PromptSuggestion.Item icon={<FileText aria-hidden />} title="Summarize this document" />
        <PromptSuggestion.Item icon={<Code aria-hidden />} title="Explain this code" />
        <PromptSuggestion.Item icon={<Globe aria-hidden />} title="Translate to Spanish" />
        <PromptSuggestion.Item icon={<ChartBar aria-hidden />} title="Analyze sales data" />
      </PromptSuggestion>
    ),
  },
};

/** A reply that is still arriving: fixed partial text, the log is `aria-busy`. */
export const Streaming: Story = {
  args: {
    children: turns('streaming'),
    isStreaming: true,
    composer: <PromptInput status="streaming" defaultValue="" />,
  },
};
