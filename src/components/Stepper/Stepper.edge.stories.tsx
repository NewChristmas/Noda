import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow, long } from '../../../.storybook/edge';
import { Stepper } from './Stepper';

const meta = { title: 'Navigation/Stepper', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Stepper aria-label="In a row">
        <Stepper.Step status="complete" title={long.label} description={long.text} />
        <Stepper.Step status="current" title="Address" />
        <Stepper.Step status="upcoming" title="Payment" />
      </Stepper>
      <Stepper aria-label="In a column" orientation="vertical">
        <Stepper.Step status="error" title={long.word} description={long.text} />
        <Stepper.Step status="upcoming" title={long.label} />
      </Stepper>
    </Edge>
  ),
};
