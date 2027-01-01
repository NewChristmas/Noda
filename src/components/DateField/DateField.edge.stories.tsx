import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { CalendarDate, CalendarDateTime } from '@internationalized/date';
import { DateField } from './DateField';

const meta = { title: 'Date & Time/Date Field', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <DateField label={long.label} description={long.text} defaultValue={new CalendarDate(9999, 12, 31)} />
      <DateField label={long.word} isRequired isInvalid errorMessage={long.text} />
      <DateField label="Year 1" defaultValue={new CalendarDate(1, 1, 1)} />
      <DateField
        label="Later than allowed"
        defaultValue={new CalendarDate(2027, 1, 2)}
        validationBehavior="aria"
        maxValue={new CalendarDate(2027, 1, 1)}
        errorMessage={long.text}
      />
      <DateField
        label="With seconds"
        granularity="second"
        defaultValue={new CalendarDateTime(2027, 12, 31, 23, 59, 59)}
      />
      <div className="w-120">
        <DateField
          size="lg"
          label="Narrow"
          granularity="minute"
          defaultValue={new CalendarDateTime(2027, 12, 31, 23, 59)}
        />
      </div>
    </Edge>
  ),
};
