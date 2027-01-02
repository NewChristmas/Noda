import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { seriesColor } from '../Chart/Chart';
import { ChartTooltip } from './ChartTooltip';

const meta = { title: 'Charts/Chart Tooltip', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ChartTooltip
        label={long.word + long.word}
        notes={[long.text, long.word + long.word]}
        payload={[
          { name: long.label, value: 123456789012345, color: seriesColor(0) },
          { name: long.word + long.word, value: '$1,234,567,890,123.45', color: seriesColor(1) },
          { name: 'Spending', value: `${long.label} ${long.word}`, color: seriesColor(2) },
          { name: 'Savings', value: null, color: seriesColor(3) },
          { value: 0 },
        ]}
      />
      <ChartTooltip payload={[{ name: 'Spending', value: 1 }]} />
      <ChartTooltip label="Nothing to show" payload={[]} />
    </Edge>
  ),
};
