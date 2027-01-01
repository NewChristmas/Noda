import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Time } from '@internationalized/date';
import { TimeField } from './TimeField';

const meta = { title: 'Date & Time/Time Field', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <TimeField label={long.label} description={long.text} defaultValue={new Time(0, 0)} />
      <TimeField label={long.word} isRequired isInvalid errorMessage={long.text} />
      <TimeField
        label="Last second of the day"
        granularity="second"
        hourCycle={12}
        defaultValue={new Time(23, 59, 59)}
      />
      <TimeField
        label="Later than allowed"
        defaultValue={new Time(18, 1)}
        maxValue={new Time(18, 0)}
        validationBehavior="aria"
        errorMessage="We close at 6 PM."
      />
      <div className="w-112">
        <TimeField size="lg" label="Narrow" granularity="second" defaultValue={new Time(23, 59, 59)} />
      </div>
    </Edge>
  ),
};
