import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Queue, QueueItem, QueueSection } from './Queue';

const meta = { title: 'AI/Queue', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Queue>
        <QueueSection type="todo" count={1_250_000} defaultOpen>
          <QueueItem status="running">{long.text}</QueueItem>
          <QueueItem description={`${long.text} ${long.word}${long.word}`}>{long.word + long.word}</QueueItem>
        </QueueSection>
        <QueueSection type="completed" defaultOpen />
      </Queue>
    </Edge>
  ),
};
