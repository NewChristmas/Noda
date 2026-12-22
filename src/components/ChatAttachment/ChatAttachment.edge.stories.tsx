import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { ChatAttachment } from './ChatAttachment';

const meta = { title: 'AI/Chat Attachment', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ChatAttachment
        mediaType="document"
        name={`${long.word}-${long.word}.pdf`}
        size="PDF · 999 999 KB"
        isPdf
        onRemove={() => {}}
      />
    </Edge>
  ),
};
