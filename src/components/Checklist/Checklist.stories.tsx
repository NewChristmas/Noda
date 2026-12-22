import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checklist, type ChecklistItemData } from './Checklist';

const initial: ChecklistItemData[] = [
  { id: 'brief', title: 'Write the component brief', done: false },
  { id: 'tokens', title: 'Check the tokens in both themes', done: false },
  { id: 'stories', title: 'Add stories and docs', done: false, description: 'Playground, states and a guidelines tab' },
  { id: 'figma', title: 'Build the Figma component', done: false },
  { id: 'review', title: 'Review on the local site', done: true },
];

function Demo(props: Omit<React.ComponentProps<typeof Checklist>, 'items' | 'onDoneChange'>) {
  const [items, setItems] = useState(initial);
  return (
    <div className="w-360">
      <Checklist
        aria-label="Release tasks"
        {...props}
        items={items}
        onDoneChange={(id, done) => setItems((list) => list.map((i) => (i.id === id ? { ...i, done } : i)))}
      />
    </div>
  );
}

const meta = {
  title: 'Data Display/Checklist',
  component: Checklist,
  args: { items: initial, doneLabel: 'Done', strikethrough: true, holdDuration: 450, size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] }, items: { control: false } },
  render: ({ items: _items, onDoneChange: _onDoneChange, ...args }) => <Demo {...args} />,
  parameters: { docs: { story: { iframeHeight: 360 } } },
} satisfies Meta<typeof Checklist>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Small: Story = { args: { size: 'sm' } };
export const WithoutLabel: Story = { args: { doneLabel: null } };
export const WithoutStrikethrough: Story = { args: { strikethrough: false } };
