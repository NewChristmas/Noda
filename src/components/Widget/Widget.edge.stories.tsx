import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { NumberValue } from '../NumberValue/NumberValue';
import { TrendChip } from '../TrendChip/TrendChip';
import { Widget } from './Widget';

const meta = { title: 'Data Display/Widget', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Widget
        title={long.label}
        description={long.text}
        trend={
          <TrendChip trend="down" size="sm">
            1 234.5%
          </TrendChip>
        }
      >
        <NumberValue size="lg" value={-9876543210} />
      </Widget>
    </Edge>
  ),
};
