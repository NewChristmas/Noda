import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { AgentTree, type AgentTreeItem } from './AgentTree';

const meta = { title: 'AI/Agent Tree', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const deep = (level: number): AgentTreeItem => ({
  id: `level-${level}`,
  name: `Level ${level}`,
  status: 'running',
  step: 'Reading the brief',
  cost: 0.01,
  duration: '1:24',
  team: level < 5 ? [deep(level + 1)] : undefined,
});

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <AgentTree aria-label="Alone" root={{ id: 'alone', name: 'Only a name' }} />
      <AgentTree aria-label="Empty team" root={{ id: 'empty', name: 'Empty team', team: [] }} />
      <AgentTree
        aria-label="Only people"
        root={{
          kind: 'person',
          id: 'a',
          name: 'Aleksey Kolesnikov',
          team: [{ kind: 'person', id: 'b', name: long.word + long.word, role: long.text }],
        }}
      />
      <AgentTree aria-label="Six levels" root={deep(0)} />
      <AgentTree
        aria-label="Long texts"
        defaultCollapsedIds={['closed']}
        root={{
          id: 'long',
          name: long.word + long.word,
          cost: 1_248_000,
          status: 'complete',
          team: [
            {
              id: 'closed',
              name: long.label,
              cost: 12_480_000.5,
              team: [
                { id: '1', name: 'Waiting', status: 'waiting' },
                { id: '2', name: 'Failed', status: 'error' },
                { kind: 'person', id: '3', name: 'Aleksey Kolesnikov' },
              ],
            },
            {
              id: 'asks',
              name: 'Asks',
              status: 'waiting',
              request: long.text + long.word + long.word,
              actions: <Button size="sm">Accept the invitation</Button>,
            },
          ],
        }}
      />
    </Edge>
  ),
};
