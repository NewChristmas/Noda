import type { Meta, StoryObj } from '@storybook/react-vite';
import { CalendarDate, CalendarDateTime } from '@internationalized/date';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Agenda, type AgendaEventData } from './Agenda';

const at = (h: number, m = 0) => new CalendarDateTime(2026, 5, 13, h, m);
const day = new CalendarDate(2026, 5, 13);

const events: AgendaEventData[] = [
  { id: 'all', title: long.label, start: day, end: day },
  { id: 'short', title: 'Five minutes', start: at(9), end: at(9, 5) },
  { id: 'a', title: long.text, start: at(10), end: at(11) },
  { id: 'b', title: long.word, start: at(10), end: at(11) },
  { id: 'c', title: 'Third at once', start: at(10, 30), end: at(11, 30) },
];

const meta = { title: 'Date & Time/Agenda', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Agenda aria-label="Crowded day" defaultView="day" defaultDate={day} now={at(9, 30)} events={events} />
      <Agenda aria-label="Empty day" defaultView="day" defaultDate={day} now={at(9, 30)} events={[]} />
    </Edge>
  ),
};
