import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { Skeleton } from './Skeleton';

const meta = { title: 'Feedback/Skeleton', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Skeleton shape="rect" />
      <Skeleton width={600} />
      <Skeleton width="100%" height={2} />
      <div className="flex gap-12">
        <Skeleton shape="circle" />
        <Skeleton width={600} className="shrink" />
      </div>
      <div className="w-120">
        <Skeleton />
      </div>
    </Edge>
  ),
};
