import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Plan, PlanStep } from './Plan';

const meta = { title: 'AI/Plan', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Plan title={long.text} details={`${long.text} ${long.word}${long.word}`} defaultOpen>
        <PlanStep>{long.text}</PlanStep>
        <PlanStep status="running">{long.word + long.word}</PlanStep>
        <PlanStep status="pending">{long.label}</PlanStep>
        <PlanStep status="error">Failed</PlanStep>
      </Plan>
      <Plan title="Move the payments" description={long.text} defaultOpen />
    </Edge>
  ),
};
