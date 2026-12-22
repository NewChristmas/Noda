import type { Meta, StoryObj } from '@storybook/react-vite';
import { FileText, MagnifyingGlass } from 'lucevias';
import { Task, TaskStep } from './Task';

const meta = {
  title: 'AI/Task',
  component: Task,
  args: { title: 'Updated the page metadata', defaultOpen: true },
  argTypes: {
    status: { control: 'inline-radio', options: ['complete', 'running', 'error'] },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-480 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Task>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Task {...args}>
      <TaskStep>Edited app/layout.tsx</TaskStep>
      <TaskStep>Edited app/page.tsx</TaskStep>
    </Task>
  ),
};

export const Running: Story = {
  args: { status: 'running', title: 'Updating the page metadata' },
  render: (args) => (
    <Task {...args}>
      <TaskStep>Edited app/layout.tsx</TaskStep>
      <TaskStep status="running">Editing app/page.tsx</TaskStep>
    </Task>
  ),
};

export const WithError: Story = {
  args: { status: 'error', title: 'Failed to update the page metadata' },
  render: (args) => (
    <Task {...args}>
      <TaskStep>Edited app/layout.tsx</TaskStep>
      <TaskStep status="error">Failed to edit app/page.tsx</TaskStep>
    </Task>
  ),
};

export const Collapsed: Story = {
  args: { defaultOpen: false },
  render: Playground.render,
};

/** Preview: several tasks in one list, each closed once done. */
export const SeveralTasks: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      <Task title="Found the project files" defaultOpen>
        <TaskStep>Searched for generateMetadata</TaskStep>
        <TaskStep>Read app/layout.tsx</TaskStep>
        <TaskStep>Read app/page.tsx</TaskStep>
      </Task>
      <Task title="Updated the page metadata" defaultOpen>
        <TaskStep>Edited app/layout.tsx</TaskStep>
        <TaskStep>Edited app/page.tsx</TaskStep>
      </Task>
    </div>
  ),
};

/** Usage: steps with an icon, and a step that links to the file. */
export const WithIcons: Story = {
  args: { title: 'Found the project files' },
  render: (args) => (
    <Task {...args}>
      <TaskStep icon={<MagnifyingGlass />}>Searched for app/page.tsx</TaskStep>
      <TaskStep icon={<FileText />} href="#app-page">
        Read app/page.tsx
      </TaskStep>
    </Task>
  ),
};
