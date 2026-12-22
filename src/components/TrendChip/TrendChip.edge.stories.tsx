import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow } from '../../../.storybook/edge';
import { TrendChip } from './TrendChip';

const meta = { title: 'Data Display/Trend Chip', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <div>
        <TrendChip trend="neutral">0%</TrendChip>
      </div>
      <div>
        <TrendChip trend="up" prefix="+" suffix="since the start of last year">
          1 234 567.89%
        </TrendChip>
      </div>
    </Edge>
  ),
};
