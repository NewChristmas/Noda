import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { NumberStepper } from './NumberStepper';

const meta = { title: 'Forms/Number Stepper', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <NumberStepper label="At the minimum" defaultValue={0} minValue={0} maxValue={10} />
      <NumberStepper label="At the maximum" defaultValue={10} minValue={0} maxValue={10} />
      <NumberStepper label={long.label} description={long.text} defaultValue={123456789} />
    </Edge>
  ),
};
