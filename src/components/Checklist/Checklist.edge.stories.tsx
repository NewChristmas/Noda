import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow, long } from '../../../.storybook/edge';
import { Checklist } from './Checklist';

const meta = { title: 'Data Display/Checklist', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Checklist
        aria-label="Long"
        onDoneChange={() => {}}
        items={[
          { id: 'a', title: long.text, description: long.text, done: false },
          { id: 'b', title: long.word, done: true },
        ]}
      />
      <Checklist aria-label="All done" onDoneChange={() => {}} items={[{ id: 'a', title: 'Only one', done: true }]} />
    </Edge>
  ),
};
