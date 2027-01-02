import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { TraceLine, TraceTitle } from '../Trace/Trace';
import { Subagent } from './Subagent';

const meta = { title: 'AI/Subagent', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Subagent
        title={long.text}
        duration="12 h 48 min"
        model={long.word + long.word}
        tools={['search', `${long.word}_${long.word}`, 'read_the_whole_repository']}
        task={`${long.text} ${long.word}${long.word}`}
        result={long.word + long.word}
        defaultOpen
      >
        <TraceLine>
          <TraceTitle>{long.text}</TraceTitle>
        </TraceLine>
      </Subagent>
      <Subagent title="Only a title" defaultOpen />
      <Subagent title="No tools" tools={[]} defaultOpen />
    </Edge>
  ),
};
