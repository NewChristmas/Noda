import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Stepper } from './Stepper';

const meta = { title: 'Navigation/Stepper', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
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
      <Stepper aria-label="Compact" variant="compact">
        <Stepper.Step status="complete" title="Address" />
        <Stepper.Step status="error" title={long.label} />
      </Stepper>
      <Stepper aria-label="Compact, all done" variant="compact" size="lg">
        <Stepper.Step status="complete" title="Address" />
        <Stepper.Step status="complete" title={long.word} />
      </Stepper>
      <Stepper aria-label="Compact, not started" variant="compact" size="sm">
        {Array.from({ length: 12 }, (_, i) => (
          <Stepper.Step key={i} title={`Step ${i + 1}`} />
        ))}
      </Stepper>
    </Edge>
  ),
};
