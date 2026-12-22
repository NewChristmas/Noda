import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { NumberField } from './NumberField';

const meta = { title: 'Forms/Number Field', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <NumberField label="At the minimum" defaultValue={0} minValue={0} maxValue={10} />
      <NumberField label="At the maximum" defaultValue={10} minValue={0} maxValue={10} />
      <NumberField label={long.label} defaultValue={-1234567890123.45} description={long.text} />
      <NumberField label="Empty" />
    </Edge>
  ),
};
