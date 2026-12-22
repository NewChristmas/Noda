import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow, long } from '../../../.storybook/edge';
import { ChatMessage } from './ChatMessage';

const meta = { title: 'AI/Chat Message', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ChatMessage role="user" timestamp="10:42" dateTime="10:42">
        {long.word + long.word}
      </ChatMessage>
      <ChatMessage
        role="assistant"
        timestamp="10:43"
        dateTime="10:43"
      >{`${long.text} https://example.com/${long.word}/${long.word}`}</ChatMessage>
    </Edge>
  ),
};
