import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { Pagination } from './Pagination';

const meta = { title: 'Navigation/Pagination', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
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
