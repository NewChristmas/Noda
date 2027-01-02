import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { ChatTool, ChatToolGroup } from './ChatTool';

const meta = { title: 'AI/Chat Tool', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ChatTool
        toolName={`search_${long.word}_${long.word}`}
        defaultExpanded
        input={JSON.stringify({ query: long.text })}
        output={long.word + long.word}
      />
      <ChatTool
        toolName="pay"
        state="output-error"
        defaultExpanded
        errorText={`${long.text} ${long.word}${long.word}`}
      />
      <ChatTool toolName={long.word + long.word} state="approval-requested" defaultExpanded />
      <ChatTool toolName="empty" defaultExpanded />
      <ChatToolGroup title={long.word + long.word} defaultExpanded>
        <ChatTool toolName={long.word + long.word} state="input-streaming" />
      </ChatToolGroup>
      <ChatToolGroup title={long.text} />
    </Edge>
  ),
};
