import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { SearchField } from '../SearchField/SearchField';
import { FilterBar, type FilterBarFilter } from './FilterBar';

const meta = { title: 'Data Display/Filter Bar', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const filters: FilterBarFilter[] = [
  { id: 'a', label: 'Type', options: [{ id: 'x', label: 'A' }] },
  {
    id: 'b',
    label: long.label,
    options: [
      { id: 'x', label: long.label },
      { id: 'y', label: long.word },
    ],
  },
];
const everything = { a: ['x'], b: ['x', 'y'] };
const search = (label: string) => <SearchField aria-label={label} placeholder={long.label} />;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <FilterBar isCompact={false} filters={filters} />
      <FilterBar
        isCompact={false}
        filters={filters}
        defaultValue={everything}
        search={search('Search payments')}
        actions={<Button variant="secondary">{long.label}</Button>}
      />
      <FilterBar isCompact filters={filters} defaultValue={everything} search={search('Search accounts')} />
      <FilterBar isCompact filters={filters} defaultValue={everything} />
    </Edge>
  ),
};
