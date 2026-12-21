import type { Meta, StoryObj } from '@storybook/react-vite';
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
        assignees: ['Anna K', 'Max S', 'Julia L', 'Ivan P', 'Olga N', 'Pavel D'],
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
        assignees: ['Anna K', 'Max S'],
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
