import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { CalendarDate } from '@internationalized/date';
import { Calendar, RangeCalendar } from './Calendar';

const today = new CalendarDate(2027, 1, 1);

const meta = { title: 'Date & Time/Calendar', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Calendar aria-label="Six weeks" today={today} defaultValue={new CalendarDate(2027, 5, 31)} />
      <Calendar aria-label="Last month there is" today={today} defaultValue={new CalendarDate(9999, 12, 31)} />
      <Calendar
        aria-label="One day allowed"
        today={today}
        defaultFocusedValue={today}
        minValue={today}
        maxValue={today}
      />
      <RangeCalendar
        aria-label="Whole month"
        today={today}
        defaultValue={{ start: new CalendarDate(2027, 2, 1), end: new CalendarDate(2027, 2, 28) }}
      />
      <RangeCalendar
        aria-label="Two months"
        today={today}
        numberOfMonths={2}
        defaultValue={{ start: new CalendarDate(2027, 1, 20), end: new CalendarDate(2027, 2, 10) }}
      />
    </Edge>
  ),
};
