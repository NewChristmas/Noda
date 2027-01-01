import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { ChatSource, ChatSources } from './ChatSource';

const meta = { title: 'AI/Chat Source', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <div className="flex">
        <ChatSource title={`${long.word}${long.word}.example.com`} href="https://example.com" showPreview={false} />
      </div>
      <ChatSources
        label={long.text}
        defaultExpanded
        sources={[
          { title: long.text },
          { title: 'brief.pdf', sourceType: 'document' },
          { title: long.word + long.word },
        ]}
      />
      <ChatSources label={long.word + long.word} sources={[{ title: 'example.com' }]} />
      <ChatSources defaultExpanded sources={[]} />
      <ChatSources sources={Array.from({ length: 1250 }, (_, i) => ({ title: `${i}.example.com` }))} />
    </Edge>
  ),
};
