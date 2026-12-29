import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { Kanban, type KanbanColumnData } from './Kanban';

const columns: KanbanColumnData[] = [
  {
    id: 'backlog',
    title: 'Backlog',
    color: 'neutral',
    cards: [
      {
        id: 'c1',
        title: 'Research competitor onboarding',
        label: 'Research',
        labelColor: 'purple',
        assignees: ['Aleksey K', 'Max S', 'Julia L', 'Ivan P', 'Olga N', 'Pavel D'],
        date: 'Jun 12',
      },
      { id: 'c2', title: 'Audit analytics event naming', label: 'Engineering', labelColor: 'blue', date: 'Jun 14' },
    ],
  },
  {
    id: 'todo',
    title: 'To do',
    color: 'blue',
    cards: [
      { id: 'c3', title: 'Design empty states for widgets', label: 'UX', labelColor: 'red', date: 'Jun 18' },
      { id: 'c4', title: 'Set up CI/CD for staging', label: 'Engineering', labelColor: 'blue', date: 'Jun 20' },
    ],
  },
  {
    id: 'progress',
    title: 'In progress',
    color: 'orange',
    cards: [
      {
        id: 'c5',
        title: 'Redesign onboarding flow',
        label: 'UX',
        labelColor: 'red',
        progress: { value: 3, max: 7 },
        assignees: ['Aleksey K', 'Max S'],
        date: 'Jun 15',
      },
      { id: 'c6', title: 'API rate limiting', label: 'Engineering', labelColor: 'blue', date: 'Jun 17' },
      { id: 'c7', title: 'Interview script for v2.5', label: 'Research', labelColor: 'purple' },
    ],
  },
  {
    id: 'review',
    title: 'In review',
    color: 'green',
    cards: [
      { id: 'c8', title: 'Push notification settings', label: 'Engineering', labelColor: 'blue', date: 'Jun 21' },
    ],
  },
  { id: 'done', title: 'Done', color: 'purple', cards: [] },
];

const meta = {
  title: 'Data Display/Kanban',
  component: Kanban,
  parameters: { layout: 'fullscreen' },
  args: { size: 'md', variant: 'plain', defaultColumns: columns, 'aria-label': 'Product board' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    variant: { control: 'inline-radio', options: ['plain', 'tinted'] },
    scrollColumns: { control: 'boolean' },
    selectionMode: { control: 'inline-radio', options: ['none', 'multiple'] },
  },
} satisfies Meta<typeof Kanban>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Docs preview: two columns at the small size, scaled down, so the board fits the frame. */
export const Preview: Story = {
  args: { size: 'sm', defaultColumns: columns.slice(0, 2) },
  render: (args) => (
    <div style={{ zoom: 0.8 }}>
      <Kanban {...args} />
    </div>
  ),
};

export const Tinted: Story = { args: { variant: 'tinted' } };

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Kanban key={size} {...args} size={size} aria-label={`Board ${size}`} defaultColumns={columns.slice(1, 4)} />
      ))}
    </div>
  ),
};

export const WithAddButton: Story = { args: { onAddCard: () => {} } };

const names = [
  'Rename the billing tabs',
  'Add a keyboard shortcut list',
  'Check colors on a projector',
  'Shorten the welcome email',
  'Remove the old export page',
  'Test sign-in on a slow network',
  'Describe the refund rules',
];

/** Long columns scroll inside themselves and fade at the edges. The header and the add button stay in view. */
export const ScrollingColumns: Story = {
  args: {
    scrollColumns: true,
    className: 'h-480',
    onAddCard: () => {},
    defaultColumns: columns.map((column) =>
      column.id === 'backlog' || column.id === 'progress'
        ? {
            ...column,
            cards: [
              ...column.cards,
              ...names.map((title, i) => ({
                id: `${column.id}-${i}`,
                title,
                label: i % 2 ? 'Engineering' : 'UX',
                labelColor: i % 2 ? ('blue' as const) : ('red' as const),
              })),
            ],
          }
        : column,
    ),
  },
};

/** The fade shows only where cards are hidden, and the add button never scrolls away. */
export const ScrollingColumnsInteraction: Story = {
  ...ScrollingColumns,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const list = canvas.getByRole('grid', { name: 'Backlog' });
    const faded = () => getComputedStyle(list).maskImage.split('rgba(0, 0, 0, 0)').length - 1;
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
    // The edges are measured once the cards are laid out, which is a frame later in Safari.
    await waitFor(() => expect(getComputedStyle(list).maskImage).toMatch(/rgba\(0, 0, 0, 0\)\)$/));
    list.scrollTop = 60;
    await waitFor(() => expect(faded()).toBe(2));
    list.scrollTop = list.scrollHeight;
    await waitFor(() => expect(faded()).toBe(1));
    await expect(getComputedStyle(list).maskImage).toMatch(/^linear-gradient\(rgba\(0, 0, 0, 0\)/);
    // A card that grows hides more below, although the size of the list stays the same.
    const card = list.lastElementChild as HTMLElement;
    card.style.paddingBottom = '200px';
    await waitFor(() => expect(faded()).toBe(2));
    card.style.paddingBottom = '';
    const board = canvas.getByRole('group', { name: 'Product board' }).getBoundingClientRect();
    for (const add of canvas.getAllByRole('button', { name: 'New task' }))
      await expect(add.getBoundingClientRect().bottom).toBeLessThan(board.bottom);
  },
};

/** An empty column keeps the same space under the dashed block as at its sides. */
export const EmptyColumnInteraction: Story = {
  args: {
    defaultColumns: [
      { id: 'a', title: 'Plain', cards: [] },
      { id: 'b', title: 'Second', cards: [] },
    ],
  },
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <>
      <Kanban {...args} />
      <Kanban {...args} variant="tinted" aria-label="Tinted board" />
      <Kanban {...args} variant="tinted" scrollColumns className="h-480" aria-label="Scrolling board" />
    </>
  ),
  play: async ({ canvas }) => {
    for (const text of canvas.getAllByText('No tasks yet')) {
      const block = text.getBoundingClientRect();
      const column = text.closest('[role=group]')!.getBoundingClientRect();
      await expect(Math.round(column.bottom - block.bottom)).toBe(12);
      await expect(Math.round(block.left - column.left)).toBe(12);
    }
  },
};

/** Card states: default, selected (checkbox-less selection with Space), dragging, focus, disabled. */
export const CardStates: Story = {
  args: {
    selectionMode: 'multiple',
    selectedKeys: new Set(['c4']),
    defaultColumns: [
      {
        id: 'states',
        title: 'Card states',
        color: 'blue',
        cards: [
          { id: 'c3', title: 'Default card', label: 'UX', labelColor: 'red', date: 'Jun 18' },
          { id: 'c4', title: 'Selected card', label: 'Engineering', labelColor: 'blue', date: 'Jun 20' },
          { id: 'c9', title: 'Disabled card', label: 'Research', labelColor: 'purple', isDisabled: true },
        ],
      },
    ],
  },
};

export const EmptyColumn: Story = {
  args: { defaultColumns: [columns[0], { id: 'empty', title: 'To do', color: 'blue', cards: [] }] },
};
