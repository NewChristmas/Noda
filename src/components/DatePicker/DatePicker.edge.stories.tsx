import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { CalendarDate, CalendarDateTime } from '@internationalized/date';
import { DatePicker, DateRangePicker } from './DatePicker';

const today = new CalendarDate(2027, 1, 1);

const meta = { title: 'Date & Time/Date Picker', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <DatePicker label={long.label} description={long.text} defaultValue={new CalendarDate(9999, 12, 31)} />
      <DatePicker label={long.word} isRequired isInvalid errorMessage={long.text} />
      <DateRangePicker
        label="Long period"
        size="lg"
        defaultValue={{ start: new CalendarDate(2026, 12, 31), end: new CalendarDate(9999, 12, 31) }}
      />
      <DateRangePicker
        label="With time"
        granularity="minute"
        defaultValue={{
          start: new CalendarDateTime(2027, 11, 30, 10, 30),
          end: new CalendarDateTime(2027, 12, 31, 23, 59),
        }}
      />
      <div className="w-120">
        <DatePicker size="sm" label="Narrow" defaultValue={today} />
      </div>
    </Edge>
  ),
  play: fits,
};

/** The longest month in the sheet of a small phone. */
export const OpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <DateRangePicker
        label="Six weeks"
        defaultOpen
        today={today}
        defaultValue={{ start: new CalendarDate(2027, 5, 1), end: new CalendarDate(2027, 5, 31) }}
      />
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};
