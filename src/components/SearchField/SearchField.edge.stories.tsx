import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { SearchField } from './SearchField';

const meta = { title: 'Forms/Search Field', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <SearchField aria-label="Long query" defaultValue={long.text} />
      <SearchField aria-label="Long placeholder" placeholder={long.text} />
    </Edge>
  ),
};
