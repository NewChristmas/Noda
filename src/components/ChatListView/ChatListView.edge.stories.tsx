import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { DotsThree } from 'lucevias';
import { IconButton } from '../IconButton/IconButton';
import { ChatListView, type ChatListViewVariant } from './ChatListView';

const meta = { title: 'AI/Chat List View', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {(['default', 'compact'] as ChatListViewVariant[]).map((variant) => (
        <ChatListView key={variant} variant={variant} selectedKey="long" aria-label={variant}>
          <ChatListView.Section title={long.word + long.word}>
            <ChatListView.Item
              id="long"
              href="#long"
              actions={<IconButton variant="ghost" size="sm" aria-label="More" icon={<DotsThree />} />}
            >
              <ChatListView.Icon />
              <ChatListView.Title>{long.text}</ChatListView.Title>
              <ChatListView.Preview>{long.text}</ChatListView.Preview>
              <ChatListView.Meta>December 31, 2026</ChatListView.Meta>
            </ChatListView.Item>
            <ChatListView.Item id="word" href="#word">
              <ChatListView.Title>{long.word + long.word}</ChatListView.Title>
              <ChatListView.Meta>{long.label}</ChatListView.Meta>
            </ChatListView.Item>
            <ChatListView.Item id="title" href="#title">
              <ChatListView.Title>Only a title</ChatListView.Title>
            </ChatListView.Item>
          </ChatListView.Section>
          <ChatListView.Section title="Nothing here yet" />
        </ChatListView>
      ))}
    </Edge>
  ),
};
