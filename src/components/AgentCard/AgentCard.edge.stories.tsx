import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { AgentCard, AgentCardStep } from './AgentCard';

const meta = { title: 'AI/Agent Card', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <AgentCard name="Only a name" />
      <AgentCard name="Only the cost" status="complete" cost="$0.00" />
      <AgentCard name="Empty context" usedTokens={0} maxTokens={200_000} defaultOpen />
      <AgentCard name="Full context" status="error" usedTokens={212_000} maxTokens={200_000} defaultOpen />
      <AgentCard name="No window" usedTokens={10} maxTokens={0} defaultOpen />
      <AgentCard
        name={long.word + long.word}
        model={long.word + long.word}
        status="waiting"
        statusLabel={long.label}
        step={long.text}
        duration="128:04:59"
        cost="$12,480.00"
        request={long.text + long.word + long.word}
        actions={
          <>
            <Button size="sm">Accept the invitation</Button>
            <Button size="sm" variant="secondary">
              Decline the invitation
            </Button>
          </>
        }
        defaultOpen
      >
        <AgentCardStep duration="128:04:59">{long.text}</AgentCardStep>
        <AgentCardStep status="error">{long.word + long.word}</AgentCardStep>
      </AgentCard>
      <AgentCard name={long.label} status="running" step={long.text} duration="1:24" cost="$0.42">
        <AgentCardStep>Closed</AgentCardStep>
      </AgentCard>
    </Edge>
  ),
};
