import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FileTree, FileTreeFile, FileTreeFolder } from './FileTree';

const meta = {
  title: 'AI/File Tree',
  component: FileTree,
  args: { 'aria-label': 'Changed files' },
  argTypes: { selectedPath: { control: 'text' } },
  decorators: [(Story) => <div className="w-320 max-w-full"><Story /></div>],
} satisfies Meta<typeof FileTree>;
export default meta;
type Story = StoryObj<typeof meta>;

const tree = (
  <>
    <FileTreeFolder name="app" defaultOpen>
      <FileTreeFile name="layout.tsx" path="app/layout.tsx" />
      <FileTreeFile name="page.tsx" path="app/page.tsx" />
    </FileTreeFolder>
    <FileTreeFolder name="components" defaultOpen>
      <FileTreeFolder name="ui" defaultOpen>
        <FileTreeFile name="button.tsx" path="components/ui/button.tsx" />
      </FileTreeFolder>
      <FileTreeFile name="login-form.tsx" path="components/login-form.tsx" />
    </FileTreeFolder>
  </>
);

export const Playground: Story = { render: (args) => <FileTree {...args}>{tree}</FileTree> };

export const Selectable: Story = {
  render: () => {
    const [path, setPath] = useState('app/page.tsx');
    return <FileTree aria-label="Changed files" selectedPath={path} onSelect={setPath}>{tree}</FileTree>;
  },
};

export const Collapsed: Story = {
  render: (args) => (
    <FileTree {...args}>
      <FileTreeFolder name="app"><FileTreeFile name="page.tsx" path="app/page.tsx" /></FileTreeFolder>
      <FileTreeFolder name="components"><FileTreeFile name="login-form.tsx" path="components/login-form.tsx" /></FileTreeFolder>
    </FileTree>
  ),
};
