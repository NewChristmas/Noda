import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow } from '../../../.storybook/edge';
import { PageDots } from './PageDots';

const meta = { title: 'Navigation/Page Dots', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <PageDots count={1} aria-label="One" />
      <PageDots count={3} defaultPage={2} aria-label="Last" />
      <PageDots count={40} defaultPage={20} aria-label="Many" />
    </Edge>
  ),
};
