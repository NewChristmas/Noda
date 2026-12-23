import type { Meta, StoryObj } from '@storybook/react-vite';
import { Folder } from 'lucevias';
import { Edge, fits, long } from '../../../.storybook/edge';
import { ListView } from './ListView';

const meta = { title: 'Data Display/List View', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const row = (id: string, title: string, description?: string) => (
  <ListView.Item key={id} id={id} textValue={title}>
    <ListView.Icon>
      <Folder />
    </ListView.Icon>
    <ListView.Title>{title}</ListView.Title>
    {description && <ListView.Description>{description}</ListView.Description>}
    <ListView.Action aria-label={`More actions for ${title}`} />
  </ListView.Item>
);

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ListView
        aria-label="Everything on, long"
        selectionMode="multiple"
        defaultPinnedKeys={['a']}
        pinnedLabel={long.label}
        onReorder={() => {}}
      >
        {row('a', long.label, long.text)}
        {row('b', long.word, long.word)}
      </ListView>
      <ListView aria-label="All pinned" defaultPinnedKeys={['a']}>
        {row('a', 'Only row')}
      </ListView>
      <ListView aria-label="Nothing pinned" defaultPinnedKeys={[]}>
        {row('a', 'Only row')}
      </ListView>
      <ListView aria-label="Empty" defaultPinnedKeys={['gone']} renderEmptyState={() => 'No files'}>
        {[]}
      </ListView>
    </Edge>
  ),
};
