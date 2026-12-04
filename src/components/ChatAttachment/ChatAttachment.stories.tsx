import type { Meta, StoryObj } from '@storybook/react-vite';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { ChatAttachment, ChatAttachmentGroup, ChatAttachmentInput } from './ChatAttachment';

const meta = {
  title: 'AI/Chat Attachment',
  component: ChatAttachment,
  args: { mediaType: 'document', name: 'brief.pdf', size: 'PDF · 824 KB', isPdf: true },
  argTypes: {
    mediaType: { control: 'select', options: ['image', 'video', 'document', 'audio', 'unknown'] },
    onRemove: { action: 'remove' },
  },
} satisfies Meta<typeof ChatAttachment>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllMedia: Story = {
  render: () => (
    <ChatAttachmentGroup>
      <ChatAttachment mediaType="image" name="screenshot.jpg" src={placeholder} />
      <ChatAttachment mediaType="video" name="demo.mp4" src={placeholder} />
      <ChatAttachment mediaType="document" name="brief.pdf" size="PDF · 824 KB" isPdf />
      <ChatAttachment mediaType="audio" name="voice-note.m4a" size="M4A · 1.2 MB" />
      <ChatAttachment mediaType="unknown" name="archive.bin" size="BIN · 3.1 MB" />
    </ChatAttachmentGroup>
  ),
};

export const WithRemove: Story = {
  render: () => (
    <ChatAttachmentGroup className="p-8">
      <ChatAttachment mediaType="image" name="screenshot.jpg" src={placeholder} onRemove={() => {}} />
      <ChatAttachment mediaType="document" name="brief.pdf" size="PDF · 824 KB" isPdf onRemove={() => {}} />
    </ChatAttachmentGroup>
  ),
};

export const Dropzone: Story = {
  render: () => (
    <div className="flex w-400 flex-col gap-16">
      <ChatAttachmentInput.Dropzone />
      <ChatAttachmentInput.Dropzone isDragging />
    </div>
  ),
};
