import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { MagnifyingGlass } from 'lucevias';
import { Task, TaskStep } from './Task';

const meta = { title: 'AI/Task', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Task title={long.text} status="running" defaultOpen>
        <TaskStep>{long.text}</TaskStep>
        <TaskStep icon={<MagnifyingGlass />} href="#">
          {long.word + long.word}
        </TaskStep>
        <TaskStep status="error">{long.word + long.word}</TaskStep>
      </Task>
      <Task title="No steps" defaultOpen />
    </Edge>
  ),
};
