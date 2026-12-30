import { useState, type ComponentProps } from 'react';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { opened } from '../../../.storybook/opened';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CalendarDate, CalendarDateTime } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { Agenda, type AgendaEventData } from './Agenda';

const NOW = new CalendarDateTime(2026, 5, 13, 10, 30);
const DATE = new CalendarDate(2026, 5, 13);
const d = (day: number, h: number, m = 0) => new CalendarDateTime(2026, 5, day, h, m);
const timed = (
  id: string,
  title: string,
  day: number,
  h: number,
  m: number,
  eh: number,
  em: number,
  extra: Partial<AgendaEventData> = {},
): AgendaEventData => ({ id, title, start: d(day, h, m), end: d(day, eh, em), ...extra });

const events: AgendaEventData[] = [
  { id: 'release', title: 'Release v2.4', start: new CalendarDate(2026, 5, 11), end: new CalendarDate(2026, 5, 11) },
  {
    id: 'travel',
    title: 'Travel',
    start: new CalendarDate(2026, 5, 12),
    end: new CalendarDate(2026, 5, 13),
    color: 'orange',
    status: 'unconfirmed',
  },
  {
    id: 'offsite',
    title: 'Company offsite',
    start: new CalendarDate(2026, 5, 14),
    end: new CalendarDate(2026, 5, 15),
    color: 'green',
  },
  ...[11, 12, 13, 14].map((day) => timed(`standup-${day}`, 'Standup', day, 9, 0, 9, 30)),
  timed('review', 'Design review', 11, 10, 0, 11, 30, { color: 'purple' }),
  timed('lunch-maria', 'Lunch with Maria', 12, 12, 0, 13, 0, { color: 'green' }),
  timed('sprint', 'Sprint planning', 13, 11, 0, 13, 0),
  timed('one-on-one', '1:1 with Max', 13, 14, 0, 15, 0, { color: 'orange', status: 'unconfirmed' }),
  timed('customer', 'Customer call', 14, 11, 0, 12, 0, { color: 'red' }),
  timed('roadmap', 'Roadmap sync', 14, 15, 0, 16, 0, { status: 'declined' }),
  timed('focus', 'Focus time', 15, 13, 0, 16, 0, { color: 'green' }),
  // Extra month-view traffic.
  ...[4, 6, 12, 18, 20, 26, 28].map((day) => timed(`gym-${day}`, 'Gym', day, 18, 30, 19, 30, { color: 'green' })),
  ...[4, 6, 8, 18, 27].map((day) => timed(`call-${day}`, 'Customer call', day, 16, 0, 17, 0, { color: 'red' })),
  ...[8, 21, 22].map((day) => timed(`lunch-${day}`, 'Lunch', day, 12, 30, 13, 30, { color: 'orange' })),
];

const meta = {
  title: 'Date & Time/Agenda',
  component: Agenda,
  parameters: { layout: 'padded' },
  args: {
    events,
    now: NOW,
    defaultDate: DATE,
    defaultView: 'week',
    AllDaySection: true,
    showCurrentTime: true,
    firstDayOfWeek: 'mon',
    startHour: 8,
    maxEventsPerCell: 2,
    'aria-label': 'Team calendar',
  },
  argTypes: {
    view: { control: 'inline-radio', options: ['day', 'week', 'month'] },
    defaultView: { control: 'inline-radio', options: ['day', 'week', 'month'] },
    firstDayOfWeek: { control: 'inline-radio', options: ['sun', 'mon'] },
    events: { control: 'object' },
    now: { control: false },
    date: { control: false },
    defaultDate: { control: false },
    selectedEventId: { control: false },
  },
  decorators: [
    (Story) => (
      <I18nProvider locale="en-US">
        <Story />
      </I18nProvider>
    ),
  ],
} satisfies Meta<typeof Agenda>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Editable state for stories: drag to move or resize, draw on empty time or press + to add, Delete to remove. */
function Editable(args: ComponentProps<typeof Agenda>) {
  const [list, setList] = useState(args.events ?? events);
  const [selected, setSelected] = useState<string | null>(args.selectedEventId ?? null);
  return (
    <Agenda
      {...args}
      events={list}
      selectedEventId={selected}
      onSelectedEventIdChange={setSelected}
      onEventChange={(ev) => setList((l) => l.map((e) => (e.id === ev.id ? ev : e)))}
      onEventDelete={(id) => setList((l) => l.filter((e) => e.id !== id))}
      onEventCreate={({ start, end }) => {
        const id = `new-${Date.now()}`;
        setList((l) => [...l, { id, title: 'New event', start, end, color: 'purple' }]);
        setSelected(id);
      }}
    />
  );
}

export const Playground: Story = { args: { selectedEventId: 'sprint' }, render: (args) => <Editable {...args} /> };

/** Docs preview: one day, at its real size. */
export const Preview: Story = {
  args: { defaultView: 'day', selectedEventId: 'sprint' },
};
export const Day: Story = { args: { defaultView: 'day', selectedEventId: 'sprint' } };
export const Week: Story = { args: { selectedEventId: 'sprint' } };
export const Month: Story = { args: { defaultView: 'month' } };
export const WithoutAllDaySection: Story = { args: { AllDaySection: false } };
export const WithoutCurrentTime: Story = { args: { showCurrentTime: false } };

export const Interactive: Story = {
  args: { selectedEventId: undefined },
};

/** Test-only: runs the interaction of Interactive; hidden from the sidebar and docs. */
export const InteractiveInteraction: Story = {
  ...Interactive,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const sprint = c.getByRole('button', { name: /Sprint planning, 11:00\sAM to 1:00\sPM/ });
    await userEvent.click(sprint);
    await expect(sprint).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(c.getByRole('radio', { name: 'Month' }));
    await expect(c.getByRole('heading', { name: 'May 2026' })).toBeInTheDocument();
    await userEvent.click(c.getByRole('button', { name: 'Next month' }));
    await expect(c.getByRole('heading', { name: 'June 2026' })).toBeInTheDocument();
  },
};

/** Delete removes the focused event; Alt + arrows move it, Alt + Shift + Up / Down resizes it. */
export const KeyboardEditing: Story = {
  args: { defaultView: 'day', defaultDate: DATE },
  render: (args) => {
    const [list, setList] = useState(events);
    return (
      <Agenda
        {...args}
        events={list}
        onEventDelete={(id) => setList((l) => l.filter((e) => e.id !== id))}
        onEventChange={(ev) => setList((l) => l.map((e) => (e.id === ev.id ? ev : e)))}
      />
    );
  },
};

/** Drag an event to move it (within a day or to another day); drag its bottom edge to resize. A dashed ghost snaps to 15 minutes and shows the new time; Escape cancels. */
export const DragAndDrop: Story = {
  args: { defaultView: 'week', defaultDate: DATE },
  render: (args) => {
    const [list, setList] = useState(events);
    return (
      <Agenda {...args} events={list} onEventChange={(ev) => setList((l) => l.map((e) => (e.id === ev.id ? ev : e)))} />
    );
  },
};

/** Draw over empty time to add an event (a click makes a one-hour one), or press + in the header. Escape cancels a drawing. */
export const AddingEvents: Story = {
  args: { defaultView: 'week', defaultDate: DATE },
  render: (args) => <Editable {...args} />,
};

/** Test-only: runs the interaction of AddingEvents; hidden from the sidebar and docs. */
export const AddingEventsInteraction: Story = {
  ...AddingEvents,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'New event' }));
    await expect(c.getByRole('button', { name: /New event, 10:30\sAM to 11:30\sAM/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  },
};

/** Test-only: runs the interaction of KeyboardEditing; hidden from the sidebar and docs. */
export const KeyboardEditingInteraction: Story = {
  ...KeyboardEditing,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    c.getByRole('button', { name: /^Sprint planning/ }).focus();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    await expect(c.getByRole('button', { name: /^Sprint planning, 11:15\sAM to 1:15\sPM/ })).toHaveFocus();
    await userEvent.keyboard('{Alt>}{Shift>}{ArrowDown}{/Shift}{/Alt}');
    await expect(c.getByRole('button', { name: /^Sprint planning, 11:15\sAM to 1:30\sPM/ })).toBeInTheDocument();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    await expect(c.getByRole('status')).toHaveTextContent(/Thursday, May 14/);
    c.getByRole('button', { name: /^1:1 with Max/ }).focus();
    await userEvent.keyboard('{Delete}');
    await expect(c.queryByRole('button', { name: /^1:1 with Max/ })).toBeNull();
  },
};

/** Test-only: the menu that moves an event without dragging; axe looks at it open. */
export const MoveMenuInteraction: Story = {
  ...KeyboardEditing,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    within(canvasElement).getByRole('button', { name: 'Move Sprint planning' }).click();
    await opened('menu', 'Move Sprint planning');
    await waitFor(() => expect(screen.getByRole('menu').contains(document.activeElement)).toBe(true));
  },
};

/** Test-only: day view names the date once, in the heading; week view keeps the day headers with today marked. */
export const DayHeaderInteraction: Story = {
  ...Day,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('heading', { name: 'Wed, May 13' })).toBeInTheDocument();
    await expect(c.queryByText('13')).toBeNull();
    await userEvent.click(c.getByRole('radio', { name: 'Week' }));
    await expect(c.getByText('13')).toHaveAttribute('aria-current', 'date');
  },
};
