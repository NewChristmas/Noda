import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Meter } from './Meter';

const meta = { title: 'Feedback/Meter', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Meter label="Empty" value={0} showScale />
      <Meter label="One percent" value={1} />
      <Meter label="Full" value={100} color="danger" showScale />
      <Meter label={long.text} value={50} valueLabel="1 234.5 of 9 999.9 GB" />
    </Edge>
  ),
};
