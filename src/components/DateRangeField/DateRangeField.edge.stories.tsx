import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { CalendarDate, CalendarDateTime } from '@internationalized/date';
import { DateRangeField } from './DateRangeField';

const meta = { title: 'Date & Time/Date Range Field', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <DateRangeField
        label={long.label}
        description={long.text}
        defaultValue={{ start: new CalendarDate(2026, 12, 31), end: new CalendarDate(9999, 12, 31) }}
      />
      <DateRangeField label={long.word} size="lg" isRequired isInvalid errorMessage={long.text} />
      <DateRangeField
        label="One day"
        defaultValue={{ start: new CalendarDate(2027, 1, 1), end: new CalendarDate(2027, 1, 1) }}
      />
      <DateRangeField
        label="Ends before it starts"
        validationBehavior="aria"
        errorMessage="The end date is before the start date."
        defaultValue={{ start: new CalendarDate(2027, 3, 1), end: new CalendarDate(2027, 2, 1) }}
      />
      <DateRangeField
        label="With time"
        granularity="minute"
        defaultValue={{
          start: new CalendarDateTime(2027, 11, 30, 10, 30),
          end: new CalendarDateTime(2027, 12, 31, 23, 59),
        }}
      />
      <div className="w-120">
        <DateRangeField
          size="sm"
          label="Narrow"
          defaultValue={{ start: new CalendarDate(2027, 11, 30), end: new CalendarDate(2027, 12, 31) }}
        />
      </div>
    </Edge>
  ),
};
