import type { Meta, StoryObj } from '@storybook/react-vite';
import { MenuItem } from '../Menu/Menu';
import { ChatAttachment, ChatAttachmentGroup } from '../ChatAttachment/ChatAttachment';
import { ChatMessageActions } from '../ChatMessageActions/ChatMessageActions';
import { ChatSources } from '../ChatSource/ChatSource';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { ChatMessage } from './ChatMessage';

const more = <MenuItem id="branch">Branch in new chat</MenuItem>;
const actions = <ChatMessageActions moreItems={more} copyText="Answer" />;
const userActions = <ChatMessageActions variant="minimal" showRetry={false} />;
const answer =
  'Use a streaming route on the server and the useChat hook on the client. Tokens arrive as they are generated, and the conversation scrolls to keep the latest line in view.';
const sources = [
  { title: 'tailwindcss.com' },
  { title: 'github.com' },
  { title: 'react.dev' },
  { title: 'developer.mozilla.org' },
];

const meta = {
  title: 'AI/Chat Message',
  component: ChatMessage,
  args: {
    role: 'assistant',
    children: answer,
    timestamp: '10:42',
    dateTime: '10:42',
    isLoading: false,
    isStreaming: false,
  },
  argTypes: {
    role: { control: 'inline-radio', options: ['user', 'assistant', 'system'] },
    avatar: { control: 'boolean' },
    actions: { control: false },
    attachments: { control: false },
    sources: { control: false },
    error: { control: 'text' },
  },
  decorators: [
    (Story) => (
      <div className="max-w-640 p-16">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatMessage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const User: Story = {
  args: {
    role: 'user',
    children: 'How do I stream responses from the API into a React chat?',
    actions: userActions,
    actionsOnHover: false,
  },
};

export const UserWithAttachments: Story = {
  args: {
    role: 'user',
    children: 'Can you compare the screenshot with the brief and list what is missing?',
    attachments: (
      <ChatAttachmentGroup className="justify-end">
        <ChatAttachment mediaType="image" name="screenshot.jpg" src={placeholder} />
        <ChatAttachment mediaType="document" name="brief.pdf" size="PDF · 824 KB" isPdf />
      </ChatAttachmentGroup>
    ),
    actions: userActions,
    actionsOnHover: false,
  },
};

export const Assistant: Story = { args: { actions, sources: <ChatSources sources={sources} /> } };
export const Streaming: Story = {
  args: { isStreaming: true, children: 'Use a streaming route on the server and the useChat hook on the cli', actions },
};
export const Loading: Story = { args: { isLoading: true, children: undefined } };
export const ErrorState: Story = {
  args: {
    error: 'Something went wrong while generating a response.',
    children: undefined,
    actions: <ChatMessageActions variant="minimal" />,
    onRetry: () => {},
  },
};
export const System: Story = {
  args: { role: 'system', children: 'Today, 10:40 · New conversation', timestamp: undefined },
};

export const Conversation: Story = {
  render: () => (
    <div role="log" aria-label="Conversation" className="flex flex-col gap-32">
      <ChatMessage role="user" actions={userActions} actionsOnHover={false}>
        How do I stream responses from the API into a React chat?
      </ChatMessage>
      <ChatMessage actions={actions} sources={<ChatSources sources={sources} />}>
        {answer}
      </ChatMessage>
      <ChatMessage isLoading />
      <ChatMessage
        error="Something went wrong while generating a response."
        onRetry={() => {}}
        actions={<ChatMessageActions variant="minimal" />}
      />
    </div>
  ),
};
