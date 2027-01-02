import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { ChatLoader, type ChatLoaderSize } from './ChatLoader';

const meta = { title: 'AI/Chat Loader', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {(['sm', 'md'] as ChatLoaderSize[]).map((size) => (
        <div key={size} className="flex flex-col gap-16">
          <ChatLoader size={size} />
          <ChatLoader type="pulse" size={size} />
          <ChatLoader type="spinner" size={size}>
            {long.text}
          </ChatLoader>
          <ChatLoader type="spinner" size={size}>
            {long.word + long.word}
          </ChatLoader>
          <ChatLoader type="skeleton" size={size} />
        </div>
      ))}
    </Edge>
  ),
};
