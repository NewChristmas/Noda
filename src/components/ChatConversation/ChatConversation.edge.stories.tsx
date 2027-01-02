import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { ChatMessage } from '../ChatMessage/ChatMessage';
import { PromptInput } from '../PromptInput/PromptInput';
import { ChatConversation } from './ChatConversation';

const meta = { title: 'AI/Chat Conversation', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ChatConversation className="h-320" initialScroll="top" composer={<PromptInput defaultValue={long.text} />}>
        <ChatMessage role="user">{long.word + long.word}</ChatMessage>
        <ChatMessage>
          {long.text} {long.word + long.word}
        </ChatMessage>
        <ChatMessage role="user">{long.text}</ChatMessage>
      </ChatConversation>
      <ChatConversation className="h-200" aria-label="One short message" showScrollButton={false}>
        <ChatMessage role="user">Hi</ChatMessage>
      </ChatConversation>
      <ChatConversation
        className="h-240"
        aria-label="Empty chat"
        isEmpty
        empty={
          <p className="text-center text-p2 text-secondary">
            {long.text} {long.word + long.word}
          </p>
        }
        composer={<PromptInput />}
      />
    </Edge>
  ),
};
