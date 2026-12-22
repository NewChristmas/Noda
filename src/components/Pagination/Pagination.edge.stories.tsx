import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow } from '../../../.storybook/edge';
import { Pagination } from './Pagination';

const meta = { title: 'Navigation/Pagination', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Pagination aria-label="One page" pageCount={1} />
      <Pagination aria-label="Middle" pageCount={1000} defaultPage={500} />
      <Pagination aria-label="Last" pageCount={1000} defaultPage={1000} variant="compact" />
    </Edge>
  ),
};
