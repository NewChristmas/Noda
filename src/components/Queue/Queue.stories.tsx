import type { Meta, StoryObj } from '@storybook/react-vite';
import { Queue, QueueItem, QueueSection } from './Queue';

const meta = {
  title: 'AI/Queue',
  component: Queue,
  args: { children: null },
  argTypes: { children: { control: false } },
  decorators: [
    (Story) => (
      <div className="w-480 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Queue>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Queue {...args}>
      <QueueSection type="todo" defaultOpen>
        <QueueItem status="running">Update the registry snapshots</QueueItem>
        <QueueItem>Add tests for the combobox</QueueItem>
      </QueueSection>
      <QueueSection type="completed">
        <QueueItem status="complete">Add a changeset</QueueItem>
      </QueueSection>
    </Queue>
  ),
};

/** A todo with a description opens to show it; one without stays a plain line. */
export const Descriptions: Story = {
  render: (args) => (
    <Queue {...args}>
      <QueueSection type="todo" defaultOpen>
        <QueueItem description="It is clipped by overflow-hidden on the field.">
          Fix the focus ring on the select trigger
        </QueueItem>
        <QueueItem>Update the registry snapshots</QueueItem>
        <QueueItem description="Typing, clearing and keyboard selection.">Add tests for the combobox</QueueItem>
      </QueueSection>
      <QueueSection type="completed" defaultOpen>
        <QueueItem status="complete" description="Cover the renamed props and the new data attributes.">
          Write the migration guide
        </QueueItem>
        <QueueItem status="complete">Add a changeset</QueueItem>
      </QueueSection>
    </Queue>
  ),
};

/** Preview: every todo done. */
export const AllCompleted: Story = {
  render: (args) => (
    <Queue {...args}>
      <QueueSection type="completed" defaultOpen>
        <QueueItem status="complete">Add a dark variant to the theme tokens</QueueItem>
        <QueueItem status="complete">Read the theme from a cookie</QueueItem>
        <QueueItem status="complete">Add a toggle to the settings page</QueueItem>
        <QueueItem status="complete">Check contrast on the charts</QueueItem>
      </QueueSection>
    </Queue>
  ),
};
