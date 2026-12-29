import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { DistributionBar } from './DistributionBar';

const meta = { title: 'Data Display/Distribution Bar', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const names = ['One', 'Two', 'Three', 'Four', 'Five', 'Six'];

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <DistributionBar label="Nothing yet" valueLabel="0" data={[]} />
      <DistributionBar
        label="All zero"
        data={[
          { name: 'Food', value: 0 },
          { name: 'Home', value: 0 },
        ]}
      />
      <DistributionBar label="Only one" data={[{ name: 'Food', value: 12 }]} />
      <DistributionBar
        label="A tiny part and a zero"
        data={[
          { name: 'Home', value: 99_999 },
          { name: 'Food', value: 1 },
          { name: 'Taxi', value: 0 },
        ]}
      />
      <DistributionBar
        label="Parts smaller than one"
        data={[
          { name: 'A', value: 0.2 },
          { name: 'B', value: 0.1 },
        ]}
      />
      <DistributionBar
        label="Over the budget"
        valueLabel="120 of 100"
        maxValue={100}
        data={[
          { name: 'Food', value: 70 },
          { name: 'Home', value: 50 },
        ]}
      />
      <DistributionBar
        label={long.text}
        valueLabel="$1,234,567,890.00"
        valueFormatter={(v) => `$${v.toLocaleString('en-US')}.00`}
        data={[
          { name: long.word, value: 1_234_567_890 },
          { name: long.label, value: 934_567_890 },
        ]}
      />
      <DistributionBar
        label="Inline"
        legend="inline"
        data={[...names, long.word, long.label].map((name) => ({ name, value: 10 }))}
      />
    </Edge>
  ),
};
