import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Selection } from 'react-aria-components';
import { Archive, FileCode, FileText, Folder, Image } from 'lucevias';
import { ListView } from './ListView';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { opened } from '../../../.storybook/opened';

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

/** Test-only: the menu of the grip, from the keyboard. */
export const MoveMenuInteraction: Story = {
  ...Reorderable,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    c.getByRole('row', { name: /Photos/ }).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(c.getByRole('button', { name: 'Move Photos' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await opened('menu', 'Move Photos');
    await expect(screen.getByRole('menuitem', { name: 'Move up' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(c.getByRole('status')).toHaveTextContent('Moved to position 3 of 5');
    // The keyboard is back on the row that moved.
    await waitFor(() => expect(c.getByRole('row', { name: /Photos/ })).toHaveFocus());
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await opened('menu', 'Move Photos'); // axe looks at the open menu
  },
};

/** Hover a row and press its pin; on a touch screen press and hold the row. It flies to the "Pinned" section. */
export const Pinnable: Story = {
  args: { selectionMode: 'none', defaultSelectedKeys: [], disabledKeys: [], defaultPinnedKeys: ['readme'] },
};

/** Pinned rows are reordered among themselves, the rest among the rest. */
export const PinnableAndReorderable: Story = {
  ...Reorderable,
  args: { ...Reorderable.args, defaultPinnedKeys: ['documents', 'readme'] },
};

export const PinInteraction: Story = {
  ...Pinnable,
  tags: ['!dev', '!autodocs'],
  args: { ...Pinnable.args, onPinnedChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const files = () => c.getAllByRole('row', { name: /^(Documents|Photos|README|package|Archive)/ });
    await expect(files()[0]).toHaveTextContent('README.md');
    await userEvent.click(c.getByRole('button', { name: 'Pin Archive' }));
    await expect(args.onPinnedChange).toHaveBeenLastCalledWith(new Set(['readme', 'archive']));
    // Pinned rows keep the order of the list, and the focus goes with the row.
    await waitFor(() => expect(files()[1]).toHaveTextContent('Archive'));
    await waitFor(() => expect(c.getByRole('button', { name: 'Unpin Archive' })).toHaveFocus());
    await expect(c.getByRole('status')).toHaveTextContent('Pinned');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(files()[4]).toHaveTextContent('Archive'));
    // The last pinned row takes the section with it.
    await userEvent.click(c.getByRole('button', { name: 'Unpin README.md' }));
    await waitFor(() => expect(c.queryByRole('rowheader', { name: 'Pinned' })).toBeNull());
    await expect(files()[0]).toHaveTextContent('Documents');
  },
};

const touch = (el: Element, type: string, x = 0) =>
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'touch', pointerId: 5, clientX: x }));

export const PressAndHoldInteraction: Story = {
  ...Pinnable,
  tags: ['!dev', '!autodocs'],
  args: { ...Pinnable.args, onPinnedChange: fn() },
  play: async ({ canvasElement, args }) => {
    const photos = within(canvasElement).getByRole('row', { name: /Photos/ });
    // A finger that moves is scrolling, not holding.
    touch(photos, 'pointerdown');
    touch(photos, 'pointermove', 20);
    await new Promise((r) => setTimeout(r, 600));
    await expect(args.onPinnedChange).not.toHaveBeenCalled();
    touch(photos, 'pointercancel');
    // A fast swipe is over the next row by its first move.
    touch(photos, 'pointerdown');
    touch(within(canvasElement).getByRole('row', { name: /Archive/ }), 'pointermove', 20);
    await new Promise((r) => setTimeout(r, 600));
    await expect(args.onPinnedChange).not.toHaveBeenCalled();
    touch(photos, 'pointerdown');
    await waitFor(() => expect(args.onPinnedChange).toHaveBeenCalledWith(new Set(['readme', 'photos'])));
  },
};

export const PinnedReorderInteraction: Story = {
  ...PinnableAndReorderable,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // The last pinned row does not leave its section.
    c.getByRole('row', { name: /README/ }).focus();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    await expect(c.getByRole('status')).toBeEmptyDOMElement();
    await userEvent.keyboard('{Alt>}{ArrowUp}{/Alt}');
    await expect(c.getByRole('status')).toHaveTextContent('Moved to position 1 of 2');
  },
};

const photos = Array.from({ length: 10000 }, (_, i) => ({
  id: `photo-${i + 1}`,
  title: `Photo ${i + 1}`,
  description: `Taken on day ${Math.floor(i / 28) + 1} of the trip`,
}));
type Photo = (typeof photos)[number];
const photoRow = (photo: Photo) => (
  <ListView.Item id={photo.id} textValue={photo.title}>
    <ListView.Icon>
      <Image />
    </ListView.Icon>
    <ListView.Title>{photo.title}</ListView.Title>
    <ListView.Description>{photo.description}</ListView.Description>
  </ListView.Item>
);

/** 10,000 photos. Only the rows in view are on the page. */
export const ManyRows: Story = {
  render: (args) => (
    <ListView
      {...args}
      aria-label="Photos"
      items={photos}
      defaultSelectedKeys={['photo-2', 'photo-3']}
      disabledKeys={[]}
      className="max-h-400 overflow-y-auto scrollbar-inset-4"
    >
      {(row) => photoRow(row as Photo)}
    </ListView>
  ),
};

/** Test-only: pins, moving and the keyboard in a long list. 1,000 rows: React for development is several times slower. */
export const ManyRowsInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { defaultSelectedKeys: [], disabledKeys: [], defaultPinnedKeys: ['photo-500', 'photo-700'] },
  render: function Render(args) {
    const [list, setList] = useState(photos.slice(0, 1000));
    return (
      <ListView
        {...args}
        aria-label="Photos"
        items={list}
        className="max-h-400 overflow-y-auto scrollbar-inset-4"
        onReorder={({ keys, target }) =>
          setList((items) => {
            const moving = items.filter((i) => keys.has(i.id));
            const rest = items.filter((i) => !keys.has(i.id));
            const at = rest.findIndex((i) => i.id === target.key) + (target.dropPosition === 'after' ? 1 : 0);
            return [...rest.slice(0, at), ...moving, ...rest.slice(at)];
          })
        }
      >
        {(row) => photoRow(row as Photo)}
      </ListView>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const grid = c.getByRole('grid');
    const row = (n: number) => c.getByRole('row', { name: new RegExp(`^Photo ${n}( |$)`) });
    const inView = (el: Element) => {
      const a = el.getBoundingClientRect();
      const view = grid.getBoundingClientRect();
      return a.bottom > view.top && a.top < view.bottom;
    };
    // The rows and the heading of the pinned ones.
    await expect(grid).toHaveAttribute('aria-rowcount', '1001');
    await expect(c.getAllByRole('row').length).toBeLessThan(40);
    await expect(row(500)).toHaveAttribute('aria-rowindex', '2');
    await expect(row(1)).toHaveAttribute('aria-rowindex', '4');

    // Two selected neighbours share one fill.
    await userEvent.click(row(1));
    await userEvent.click(row(2));
    await waitFor(() => expect(getComputedStyle(row(2), '::before').borderTopLeftRadius).toBe('0px'));

    row(2).focus();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    await expect(c.getByRole('status')).toHaveTextContent('Moved to position 3 of 998');
    await waitFor(() => expect(row(2)).toHaveFocus());
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    await expect(c.getByRole('button', { name: 'Move Photo 2' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await opened('menu', 'Move Photo 2');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Move to bottom' }));
    await expect(c.getByRole('status')).toHaveTextContent('Moved to position 998 of 998');
    await waitFor(() => expect(row(2)).toHaveAttribute('aria-rowindex', '1001'));

    row(1).focus();
    await userEvent.keyboard('{End}');
    await waitFor(() => expect(row(2)).toHaveFocus());
    await waitFor(() => expect(inView(row(2))).toBe(true));
    await waitFor(() => expect(inView(row(1000))).toBe(true));
    await userEvent.click(within(row(1000)).getByRole('button', { name: 'Pin Photo 1000' }));
    await waitFor(() => expect(row(1000)).toHaveAttribute('aria-rowindex', '4'));
  },
};
