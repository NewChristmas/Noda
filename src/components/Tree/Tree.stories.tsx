import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Key, Selection } from 'react-aria-components';
import { expect, userEvent, within } from 'storybook/test';
import { FilePdf, FileText } from 'lucevias';
import { Tree } from './Tree';

const meta = {
  title: 'Data Display/Tree',
  component: Tree,
  args: {
    size: 'md',
    showGuides: false,
    selectionMode: 'single',
    defaultExpandedKeys: ['accounts', 'current'],
    defaultSelectedKeys: ['card1'],
    disabledKeys: ['archive'],
    'aria-label': 'Accounts',
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] },
  },
  // Fixed box with the tree at the top: expanding or collapsing never resizes or re-centres the preview.
  decorators: [
    (Story) => (
      <div className="h-[440px] w-[280px] max-w-full">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { iframeHeight: 520 } } },
  render: (args) => (
    <Tree {...args}>
      <Tree.Item id="accounts" title="Accounts">
        <Tree.Item id="current" title="Current account" meta={3}>
          <Tree.Item id="statement" title="Statement March.pdf" />
          <Tree.Item id="card1" title="Card •• 4821" />
          <Tree.Item id="card2" title="Card •• 7310" />
        </Tree.Item>
        <Tree.Item id="savings" title="Savings" meta={2}>
          <Tree.Item id="deposit" title="Deposit" />
        </Tree.Item>
      </Tree.Item>
      <Tree.Item id="documents" title="Documents" meta={8}>
        <Tree.Item id="contract" title="Contract" />
      </Tree.Item>
      <Tree.Item id="archive" title="Archive" />
    </Tree>
  ),
} satisfies Meta<typeof Tree>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const WithGuides: Story = { args: { showGuides: true } };
export const Checkboxes: Story = { args: { selectionMode: 'multiple', defaultSelectedKeys: ['card1'] } };
/** A parent checkbox selects all its descendants; with only some selected it is indeterminate. */
export const CascadingCheckboxes: Story = {
  args: {
    selectionMode: 'multiple',
    defaultSelectedKeys: [],
    disabledKeys: [],
    defaultExpandedKeys: ['accounts', 'current', 'savings'],
  },
};

/** Test-only: runs the interaction of CascadingCheckboxes; hidden from the sidebar and docs. */
export const CascadingCheckboxesInteraction: Story = {
  ...CascadingCheckboxes,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const box = (name: RegExp) => within(c.getByRole('row', { name })).getByRole('checkbox');
    await userEvent.click(box(/^Current account/));
    for (const n of [/^Current account/, /^Statement/, /^Card •• 4821/, /^Card •• 7310/])
      await expect(box(n)).toBeChecked();
    // Only part of Accounts is selected: indeterminate, not checked.
    await expect(box(/^Accounts/)).toBePartiallyChecked();
    await userEvent.click(box(/^Card •• 7310/));
    await expect(box(/^Current account/)).not.toBeChecked();
    await userEvent.click(box(/^Accounts/));
    await expect(box(/^Savings/)).toBeChecked();
    await expect(box(/^Deposit/)).toBeChecked();
    await expect(box(/^Accounts/)).toBeChecked();
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex gap-24">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="w-[220px]">
          <Tree {...args} size={size} aria-label={`Size ${size}`} defaultExpandedKeys={['accounts']}>
            <Tree.Item id="accounts" title="Accounts" meta={2}>
              <Tree.Item id="card1" title="Card •• 4821" />
              <Tree.Item id="card2" title="Card •• 7310" />
            </Tree.Item>
          </Tree>
        </div>
      ))}
    </div>
  ),
};

export const FileTree: Story = {
  args: {
    selectionMode: 'single',
    defaultExpandedKeys: ['statements', '2026'],
    defaultSelectedKeys: ['march'],
    disabledKeys: [],
    'aria-label': 'Statements',
  },
  render: (args) => (
    <Tree {...args}>
      <Tree.Item id="statements" title="Statements">
        <Tree.Item id="2026" title="2026">
          <Tree.Item id="march" title="March.pdf" icon={<FilePdf />} />
          <Tree.Item id="february" title="February.pdf" icon={<FilePdf />} />
        </Tree.Item>
        <Tree.Item id="2025" title="2025">
          <Tree.Item id="contract" title="Contract.txt" icon={<FileText />} />
        </Tree.Item>
      </Tree.Item>
    </Tree>
  ),
};

export const ControlledExpansion: Story = {
  render: (args) => {
    const [open, setOpen] = useState<Set<Key>>(new Set(['accounts']));
    const [sel, setSel] = useState<Selection>(new Set());
    return (
      <Tree {...args} expandedKeys={open} onExpandedChange={setOpen} selectedKeys={sel} onSelectionChange={setSel}>
        <Tree.Item id="accounts" title="Accounts" meta={2}>
          <Tree.Item id="card1" title="Card •• 4821" />
          <Tree.Item id="card2" title="Card •• 7310" />
        </Tree.Item>
        <Tree.Item id="documents" title="Documents" meta={1}>
          <Tree.Item id="contract" title="Contract" />
        </Tree.Item>
      </Tree>
    );
  },
};
