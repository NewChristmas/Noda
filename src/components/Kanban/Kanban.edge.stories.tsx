import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Kanban, type KanbanColor, type KanbanColumnData } from './Kanban';

const meta = { title: 'Data Display/Kanban', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const colors: KanbanColor[] = ['neutral', 'blue', 'orange', 'red', 'green', 'purple'];

// Ten cards on purpose: the contrast check skips one-character text, so it only sees a two-digit count.
const board: KanbanColumnData[] = colors.map((color) => ({
  id: color,
  title: color,
  color,
  cards: Array.from({ length: 10 }, (_, i) => ({ id: `${color}-${i}`, title: `Task ${i + 1}` })),
}));

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Kanban
        aria-label="Long text"
        size="sm"
        defaultColumns={[
          { id: 'long', title: long.label, cards: [{ id: 'card', title: long.text, label: long.label }] },
          { id: 'empty', title: 'Empty', cards: [] },
        ]}
      />
    </Edge>
  ),
};

export const TintedCounts: StoryObj<typeof meta> = {
  render: () => (
    <Edge width={1700}>
      <Kanban aria-label="Every colour" variant="tinted" size="sm" defaultColumns={board} />
    </Edge>
  ),
};
