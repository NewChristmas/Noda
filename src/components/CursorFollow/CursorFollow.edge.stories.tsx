import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { CursorFollow } from './CursorFollow';

const meta = { title: 'Animation/Cursor Follow', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <CursorFollow className="rounded-16 bg-secondary p-16 text-p2" follower={<span>{long.label}</span>}>
        {long.word + long.word} {long.text}
      </CursorFollow>
      <CursorFollow className="size-24 rounded-8 bg-secondary" />
    </Edge>
  ),
};
