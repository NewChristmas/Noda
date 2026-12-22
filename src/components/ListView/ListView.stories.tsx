import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Selection } from 'react-aria-components';
import { Archive, FileCode, FileText, Folder, Image } from 'lucevias';
import { ListView } from './ListView';
import { expect, userEvent, within } from 'storybook/test';

const rows = [
  { id: 'documents', title: 'Documents', description: 'Updated 2 days ago', icon: <Folder /> },
  { id: 'photos', title: 'Photos', description: 'Updated 1 week ago', icon: <Image /> },
  { id: 'readme', title: 'README.md', description: 'Updated 3 hours ago', icon: <FileText /> },
  { id: 'package', title: 'package.json', description: 'Updated yesterday', icon: <FileCode /> },
  { id: 'archive', title: 'Archive', description: 'Updated last month', icon: <Archive /> },
];

const meta = {
  title: 'Data Display/List View',
  component: ListView,
  args: {
    variant: 'default',
    selectionMode: 'multiple',
    defaultSelectedKeys: ['photos', 'package'],
    disabledKeys: ['archive'],
    'aria-label': 'Files',
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['default', 'secondary'] },
    selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] },
  },
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <ListView {...args}>
      {rows.map((r) => (
        <ListView.Item key={r.id} id={r.id} textValue={r.title}>
          <ListView.Icon>{r.icon}</ListView.Icon>
          <ListView.Title>{r.title}</ListView.Title>
          <ListView.Description>{r.description}</ListView.Description>
        </ListView.Item>
      ))}
    </ListView>
  ),
} satisfies Meta<typeof ListView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Secondary: Story = { args: { variant: 'secondary' } };
export const SingleSelection: Story = { args: { selectionMode: 'single', defaultSelectedKeys: ['photos'] } };
export const NoSelection: Story = { args: { selectionMode: 'none', defaultSelectedKeys: undefined } };

export const WithRowAction: Story = {
  render: (args) => (
    <ListView {...args} selectionMode="none">
      {rows.map((r) => (
        <ListView.Item key={r.id} id={r.id} textValue={r.title}>
          <ListView.Icon>{r.icon}</ListView.Icon>
          <ListView.Title>{r.title}</ListView.Title>
          <ListView.Description>{r.description}</ListView.Description>
          <ListView.Action aria-label={`More actions for ${r.title}`} />
        </ListView.Item>
      ))}
    </ListView>
  ),
};

export const Controlled: Story = {
  render: (args) => {
    const [keys, setKeys] = useState<Selection>(new Set(['readme']));
    return (
      <div className="flex flex-col gap-8">
        <ListView {...args} selectedKeys={keys} onSelectionChange={setKeys}>
          {rows.map((r) => (
            <ListView.Item key={r.id} id={r.id} textValue={r.title}>
              <ListView.Title>{r.title}</ListView.Title>
              <ListView.Description>{r.description}</ListView.Description>
            </ListView.Item>
          ))}
        </ListView>
        <p className="text-p3 text-secondary">{keys === 'all' ? 'All' : keys.size} selected</p>
      </div>
    );
  },
};

export const ListViewInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const docs = c.getByRole('row', { name: /Documents/ });
    await expect(c.getByRole('row', { name: /Photos/ })).toHaveAttribute('aria-selected', 'true');
    await expect(docs).toHaveAttribute('aria-selected', 'false');
    await userEvent.click(docs);
    await expect(docs).toHaveAttribute('aria-selected', 'true');
    await expect(c.getByRole('row', { name: /Photos/ })).toHaveAttribute('aria-selected', 'true');
    await expect(c.getByRole('row', { name: /Archive/ })).toHaveAttribute('aria-disabled', 'true');
  },
};

/** Drag a row by its grip, or focus a row and press Alt + Up / Down. */
export const Reorderable: Story = {
  args: { selectionMode: 'none', defaultSelectedKeys: [], disabledKeys: [] },
  render: function Render(args) {
    const [list, setList] = useState(rows);
    return (
      <ListView
        {...args}
        aria-label="Pinned folders"
        onReorder={({ keys, target }) =>
          setList((items) => {
            const moving = items.filter((i) => keys.has(i.id));
            const rest = items.filter((i) => !keys.has(i.id));
            const at = rest.findIndex((i) => i.id === target.key) + (target.dropPosition === 'after' ? 1 : 0);
            return [...rest.slice(0, at), ...moving, ...rest.slice(at)];
          })
        }
      >
        {list.map((r) => (
          <ListView.Item key={r.id} id={r.id} textValue={r.title}>
            <ListView.Icon>{r.icon}</ListView.Icon>
            <ListView.Title>{r.title}</ListView.Title>
            <ListView.Description>{r.description}</ListView.Description>
          </ListView.Item>
        ))}
      </ListView>
    );
  },
};

export const ReorderInteraction: Story = {
  ...Reorderable,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const archive = c.getByRole('row', { name: /Archive/ });
    archive.focus();
    await userEvent.keyboard('{Alt>}{ArrowUp}{/Alt}');
    const names = c.getAllByRole('row').map((r) => r.textContent ?? '');
    await expect(names[3]).toMatch(/Archive/);
    await expect(c.getByRole('status')).toHaveTextContent('Moved to position 4 of 5');
  },
};
