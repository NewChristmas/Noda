import type { AgentTreeItem } from './AgentTree';

/** Everything under one agent, and what the branch cost together with the agent itself. */
export interface Branch {
  agents: number;
  people: number;
  waiting: number;
  failed: number;
  /** Undefined when nobody in the branch has a `cost`, so no zero is shown in its place. */
  cost?: number;
}

const own = (item: AgentTreeItem): Branch => {
  if (item.kind === 'person') return { agents: 0, people: 1, waiting: 0, failed: 0 };
  return {
    agents: 1,
    people: 0,
    waiting: item.status === 'waiting' ? 1 : 0,
    failed: item.status === 'error' ? 1 : 0,
    cost: item.cost,
  };
};

const add = (a: Branch, b: Branch): Branch => ({
  agents: a.agents + b.agents,
  people: a.people + b.people,
  waiting: a.waiting + b.waiting,
  failed: a.failed + b.failed,
  cost: a.cost === undefined ? b.cost : a.cost + (b.cost ?? 0),
});

/** Counts who is under `item`. The numbers of people and agents leave `item` out, the cost does not. */
export function branchOf(item: AgentTreeItem): Branch {
  const start: Branch = { agents: 0, people: 0, waiting: 0, failed: 0, cost: own(item).cost };
  return (item.team ?? []).reduce((sum, child) => {
    // The branch of the child has the child's own cost already.
    return add(add(sum, { ...own(child), cost: undefined }), branchOf(child));
  }, start);
}

const levels = (item: AgentTreeItem): number =>
  item.team?.length ? 1 + Math.max(...item.team.map((child) => levels(child))) : 0;

/** The narrowest card that reads well, the step to the side of every next level, and the room between columns. */
const CARD = 240;
/** Wide enough for the name and the status, the model and the cost to share a line. */
export const ROOMY_CARD = 280;
const INDENT = 24;
const COLUMN_GAP = 16;

/** The width the chart needs with every branch open, so opening and closing one never switches the layout. */
export function chartWidth(root: AgentTreeItem, card = CARD): number {
  const team = root.team ?? [];
  const columns = team.reduce((sum, child) => sum + card + INDENT * levels(child), 0);
  return Math.max(card, columns + COLUMN_GAP * Math.max(0, team.length - 1));
}
