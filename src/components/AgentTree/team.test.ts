import { expect, test } from 'vitest';
import type { AgentTreeItem } from './AgentTree';
import { branchOf, chartWidth } from './team';

const root: AgentTreeItem = {
  kind: 'person',
  id: 'me',
  name: 'Aleksey Kolesnikov',
  team: [
    {
      id: 'lead',
      name: 'Lead',
      cost: 1,
      status: 'waiting',
      team: [
        { id: 'a', name: 'A', cost: 0.5, status: 'waiting' },
        { id: 'b', name: 'B', status: 'error' },
        { kind: 'person', id: 'c', name: 'C' },
      ],
    },
    { id: 'solo', name: 'Solo', cost: 0.25 },
  ],
};

test('counts everyone below and adds the cost up, with the agent itself', () => {
  expect(branchOf(root)).toEqual({ agents: 4, people: 1, waiting: 2, failed: 1, cost: 1.75 });
  expect(branchOf(root.team?.[0] as AgentTreeItem)).toEqual({ agents: 2, people: 1, waiting: 1, failed: 1, cost: 1.5 });
});

test('no cost stays no cost, and a zero stays a zero', () => {
  const team = (cost?: number): AgentTreeItem => ({ id: 'x', name: 'X', team: [{ id: 'y', name: 'Y', cost }] });
  expect(branchOf(team()).cost).toBeUndefined();
  expect(branchOf(team(0)).cost).toBe(0);
});

test('the chart needs a column for each direct report, wider with every level below', () => {
  expect(chartWidth(root)).toBe(264 + 16 + 240);
  expect(chartWidth({ id: 'alone', name: 'Alone' })).toBe(240);
});
