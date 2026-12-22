import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { Heading, I18nProvider, ToggleButton, useLocale } from 'react-aria-components';
import {
  type CalendarDate,
  CalendarDateTime,
  DateFormatter,
  getLocalTimeZone,
  isSameDay,
  isWeekend,
  now as getNow,
  startOfMonth,
  startOfWeek,
  toCalendarDate,
  toCalendarDateTime,
} from '@internationalized/date';
import { CaretLeft, CaretRight, Plus } from 'lucevias';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { SegmentedControl, SegmentedControlItem } from '../SegmentedControl/SegmentedControl';
import { cx } from '../../utils/cx';

export type AgendaView = 'day' | 'week' | 'month';
export type AgendaColor = 'blue' | 'green' | 'orange' | 'red' | 'purple';
export type AgendaStatus = 'confirmed' | 'unconfirmed' | 'declined';

/** Figma `event`. A `CalendarDate` start/end makes it an all-day event (end inclusive); `CalendarDateTime` makes it a timed one (same day). */
export interface AgendaEventData {
  id: string;
  /** Figma "Title". */
  title: string;
  start: CalendarDate | CalendarDateTime;
  end: CalendarDate | CalendarDateTime;
  /** Figma "Color". Default blue. */
  color?: AgendaColor;
  /** Figma "Status". Default confirmed. */
  status?: AgendaStatus;
}

interface Hue {
  fill: string;
  dash: string;
  allDay: string;
  month: string;
  title: string;
  time: string;
  dot: string;
  monthTitle: string;
  monthTime: string;
}
// Full class names on purpose: Tailwind only generates classes it can read in the source.
const hues: Record<AgendaColor, Hue> = {
  blue: {
    fill: 'bg-accent-blue-100 border-accent-blue-500 data-selected:bg-accent-blue-500 data-selected:border-accent-blue-600',
    dash: 'border-accent-blue-400 data-selected:bg-accent-blue-500',
    allDay: 'bg-accent-blue-100 data-selected:bg-accent-blue-500',
    month: 'data-selected:bg-accent-blue-100',
    title: 'text-accent-blue-800',
    time: 'text-accent-blue-700',
    dot: 'bg-accent-blue-500',
    monthTitle: 'group-data-selected/ev:text-accent-blue-800',
    monthTime: 'group-data-selected/ev:text-accent-blue-700',
  },
  green: {
    fill: 'bg-accent-green-100 border-accent-green-500 data-selected:bg-accent-green-500 data-selected:border-accent-green-600',
    dash: 'border-accent-green-400 data-selected:bg-accent-green-500',
    allDay: 'bg-accent-green-100 data-selected:bg-accent-green-500',
    month: 'data-selected:bg-accent-green-100',
    title: 'text-accent-green-800',
    time: 'text-accent-green-700',
    dot: 'bg-accent-green-500',
    monthTitle: 'group-data-selected/ev:text-accent-green-800',
    monthTime: 'group-data-selected/ev:text-accent-green-700',
  },
  orange: {
    fill: 'bg-accent-orange-100 border-accent-orange-500 data-selected:bg-accent-orange-500 data-selected:border-accent-orange-600',
    dash: 'border-accent-orange-400 data-selected:bg-accent-orange-500',
    allDay: 'bg-accent-orange-100 data-selected:bg-accent-orange-500',
    month: 'data-selected:bg-accent-orange-100',
    title: 'text-accent-orange-800',
    time: 'text-accent-orange-700',
    dot: 'bg-accent-orange-500',
    monthTitle: 'group-data-selected/ev:text-accent-orange-800',
    monthTime: 'group-data-selected/ev:text-accent-orange-700',
  },
  red: {
    fill: 'bg-accent-red-100 border-accent-red-500 data-selected:bg-accent-red-500 data-selected:border-accent-red-600',
    dash: 'border-accent-red-400 data-selected:bg-accent-red-500',
    allDay: 'bg-accent-red-100 data-selected:bg-accent-red-500',
    month: 'data-selected:bg-accent-red-100',
    title: 'text-accent-red-800',
    time: 'text-accent-red-700',
    dot: 'bg-accent-red-500',
    monthTitle: 'group-data-selected/ev:text-accent-red-800',
    monthTime: 'group-data-selected/ev:text-accent-red-700',
  },
  purple: {
    fill: 'bg-accent-purple-100 border-accent-purple-500 data-selected:bg-accent-purple-500 data-selected:border-accent-purple-600',
    dash: 'border-accent-purple-400 data-selected:bg-accent-purple-500',
    allDay: 'bg-accent-purple-100 data-selected:bg-accent-purple-500',
    month: 'data-selected:bg-accent-purple-100',
    title: 'text-accent-purple-800',
    time: 'text-accent-purple-700',
    dot: 'bg-accent-purple-500',
    monthTitle: 'group-data-selected/ev:text-accent-purple-800',
    monthTime: 'group-data-selected/ev:text-accent-purple-700',
  },
};

const HOUR = 40; // px per hour in the time grid
const GUTTER = 64; // px, hour labels
const isTimed = (e: AgendaEventData) => 'hour' in e.start;
const minutes = (d: CalendarDate | CalendarDateTime) => ('hour' in d ? d.hour * 60 + d.minute : 0);
type Time = (d: CalendarDate | CalendarDateTime) => string;
/** Time labels in the active locale (12 or 24 hour clock). Wall-clock values are formatted in UTC so DST never shifts them. */
function useTime(): Time {
  const { locale } = useLocale();
  return useMemo(() => {
    const f = new DateFormatter(locale, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
    return (d) => ('hour' in d ? f.format(d.toDate('UTC')) : '');
  }, [locale]);
}
const label = (e: AgendaEventData, hm: Time) =>
  `${e.title}, ${isTimed(e) ? `${hm(e.start)} to ${hm(e.end)}` : 'all day'}`;
const days = (from: CalendarDate, n: number) => Array.from({ length: n }, (_, i) => from.add({ days: i }));
const covers = (e: AgendaEventData, d: CalendarDate) =>
  toCalendarDate(e.start).compare(d) <= 0 && toCalendarDate(e.end).compare(d) >= 0;

function useControlled<T>(value: T | undefined, initial: T, onChange?: (v: T) => void) {
  const [inner, setInner] = useState(initial);
  return [
    value !== undefined ? value : inner,
    (v: T) => {
      if (value === undefined) setInner(v);
      onChange?.(v);
    },
  ] as const;
}

/** Figma "Agenda Event": one timed event in the day and week grid. `short` (30 min or less) puts title and time on one line. */
export function AgendaEvent({
  event,
  isSelected,
  isPast,
  short,
  editable,
  isDragging,
  onChange,
  style,
}: {
  event: AgendaEventData;
  isSelected?: boolean;
  isPast?: boolean;
  short?: boolean /** Pointer drag to move, bottom edge to resize (wired by `Agenda`). */;
  editable?: boolean;
  isDragging?: boolean;
  onChange?: (selected: boolean) => void;
  style?: React.CSSProperties;
}) {
  const { color = 'blue', status = 'confirmed' } = event;
  const h = hues[color];
  const hm = useTime();
  return (
    <ToggleButton
      data-agenda-event={event.id}
      aria-label={label(event, hm)}
      isSelected={isSelected}
      onChange={onChange}
      style={style}
      data-short={short || undefined}
      className={cx(
        'group/ev absolute flex overflow-hidden rounded-(--shape-agenda-event-container) px-8 text-left outline-none data-focus-visible:focus-ring',
        short ? 'items-center gap-4 py-2' : 'flex-col gap-2 py-4',
        status === 'confirmed'
          ? `border-l-3 ${h.fill}`
          : status === 'unconfirmed'
            ? `border border-dashed bg-primary ${h.dash}`
            : 'border border-primary bg-primary',
        isPast ? 'opacity-55' : '',
        editable ? 'cursor-grab' : '',
        // While its copy is carried, the event leaves a dashed outline where it was.
        isDragging ? `!border !border-dashed !bg-transparent ${h.dash.split(' ')[0]} [&>span]:invisible` : '',
      )}
    >
      <span
        className={`truncate text-p3 font-medium ${status === 'declined' ? 'text-tertiary line-through' : `${h.title} group-data-selected/ev:text-on-color`}`}
      >
        {event.title}
      </span>
      <span
        className={`truncate text-c2 ${status === 'declined' ? 'text-tertiary' : `${h.time} group-data-selected/ev:text-on-color`}`}
      >
        {short ? hm(event.start) : `${hm(event.start)} – ${hm(event.end)}`}
      </span>
      {editable && <span aria-hidden data-agenda-resize className="absolute inset-x-0 bottom-0 h-8 cursor-ns-resize" />}
    </ToggleButton>
  );
}

/** Figma "Agenda All-day Event": bar in the all-day section. */
export function AgendaAllDayEvent({
  event,
  isSelected,
  onChange,
  className = '',
  style,
}: {
  event: AgendaEventData;
  isSelected?: boolean;
  onChange?: (selected: boolean) => void;
  className?: string;
  style?: React.CSSProperties;
}) {
  const { color = 'blue', status = 'confirmed' } = event;
  const h = hues[color];
  const hm = useTime();
  return (
    <ToggleButton
      data-agenda-event={event.id}
      aria-label={label(event, hm)}
      isSelected={isSelected}
      onChange={onChange}
      style={style}
      className={cx(
        'group/ev flex h-24 min-w-0 items-center rounded-(--shape-agenda-all-day-event-container) px-8 text-left outline-none data-focus-visible:focus-ring',
        status === 'confirmed'
          ? h.allDay
          : status === 'unconfirmed'
            ? `border border-dashed bg-primary ${h.dash}`
            : 'border border-primary bg-primary',
        className,
      )}
    >
      <span
        className={`truncate text-p3 font-medium ${status === 'declined' ? 'text-tertiary line-through' : `${h.title} group-data-selected/ev:text-on-color`}`}
      >
        {event.title}
      </span>
    </ToggleButton>
  );
}

/** Figma "Agenda Month Event": dot, title and time inside a month cell. */
export function AgendaMonthEvent({
  event,
  isSelected,
  onChange,
}: {
  event: AgendaEventData;
  isSelected?: boolean;
  onChange?: (selected: boolean) => void;
}) {
  const h = hues[event.color ?? 'blue'];
  const hm = useTime();
  return (
    <ToggleButton
      data-agenda-event={event.id}
      aria-label={label(event, hm)}
      isSelected={isSelected}
      onChange={onChange}
      className={`group/ev flex h-20 w-full min-w-0 items-center gap-4 rounded-(--shape-agenda-month-event-container) px-4 text-left text-c2 outline-none data-focus-visible:focus-ring ${h.month}`}
    >
      <span aria-hidden className={`size-6 shrink-0 rounded-full ${h.dot}`} />
      <span
        className={`min-w-0 flex-1 truncate text-primary ${event.status === 'declined' ? 'line-through' : ''} ${h.monthTitle}`}
      >
        {event.title}
      </span>
      {isTimed(event) && <span className={`shrink-0 text-secondary ${h.monthTime}`}>{hm(event.start)}</span>}
    </ToggleButton>
  );
}

/** Figma "Agenda Day Header": weekday and date above a day column. */
export function AgendaDayHeader({
  date,
  isToday,
  isWeekend: weekend,
}: {
  date: CalendarDate;
  isToday?: boolean;
  isWeekend?: boolean;
}) {
  const { locale } = useLocale();
  return (
    <div className={`flex flex-col items-center gap-2 py-4 ${weekend ? 'bg-secondary' : ''}`}>
      <span className={`text-c2 ${isToday ? 'text-accent' : 'text-secondary'}`}>
        {new DateFormatter(locale, { weekday: 'short' }).format(date.toDate('UTC'))}
      </span>
      <span
        aria-current={isToday ? 'date' : undefined}
        className={`flex size-28 items-center justify-center rounded-full text-p3 font-medium ${isToday ? 'bg-accent text-on-color' : 'text-primary'}`}
      >
        {date.day}
      </span>
    </div>
  );
}

/** Figma "Agenda Current Time": time badge and line across the time grid. */
export function AgendaCurrentTime({ time, style }: { time: string; style?: React.CSSProperties }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 z-10 flex h-20 items-center" style={style}>
      <span className="ml-6 min-w-42 whitespace-nowrap rounded-(--shape-agenda-current-time-badge) bg-accent px-4 py-2 text-center text-c2 text-on-color">
        {time}
      </span>
      <span className="h-2 flex-1 bg-accent" />
    </div>
  );
}

/** Figma "Agenda Month Cell": day cell with events and a "N more" link. */
export function AgendaMonthCell({
  date,
  isToday,
  isOutside,
  isWeekend: weekend,
  onMore,
  hidden,
  children,
}: {
  date: CalendarDate;
  isToday?: boolean;
  isOutside?: boolean;
  isWeekend?: boolean;
  hidden?: number;
  onMore?: () => void;
  children?: ReactNode;
}) {
  return (
    <div
      role="gridcell"
      className={`flex min-h-96 min-w-0 flex-col gap-2 border-r border-b border-secondary p-4 ${weekend ? 'bg-secondary' : 'bg-primary'}`}
    >
      <span
        aria-current={isToday ? 'date' : undefined}
        className={`flex size-24 items-center justify-center self-start rounded-full text-c1 ${isToday ? 'bg-accent text-on-color' : isOutside ? 'text-tertiary' : 'text-primary'}`}
      >
        {date.day}
      </span>
      <ul className="flex flex-col gap-2">{children}</ul>
      {hidden !== undefined && hidden > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onPress={onMore}
          className="h-16 self-start px-4 text-c2 font-normal text-secondary"
        >
          {hidden} more
        </Button>
      )}
    </div>
  );
}

/** Figma "Agenda Header": heading, view selector, previous / next and Today. */
export function AgendaHeader({
  heading,
  view,
  onViewChange,
  onPrevious,
  onNext,
  onToday,
  onAdd,
}: {
  heading: string;
  view: AgendaView;
  onViewChange: (view: AgendaView) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void /** Shows a "New event" button. */;
  onAdd?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-12 px-12 py-8">
      <Heading level={2} aria-live="polite" className="font-heading text-h4 text-primary">
        {heading}
      </Heading>
      <div className="flex items-center gap-8">
        <div className="w-240">
          <SegmentedControl
            size="sm"
            aria-label="View"
            selectedKey={view}
            onSelectionChange={(k) => onViewChange(k as AgendaView)}
          >
            <SegmentedControlItem value="day">Day</SegmentedControlItem>
            <SegmentedControlItem value="week">Week</SegmentedControlItem>
            <SegmentedControlItem value="month">Month</SegmentedControlItem>
          </SegmentedControl>
        </div>
        <div className="flex items-center gap-4">
          <IconButton
            variant="ghost"
            size="sm"
            aria-label={`Previous ${view}`}
            icon={<CaretLeft aria-hidden />}
            onPress={onPrevious}
          />
          <IconButton
            variant="ghost"
            size="sm"
            aria-label={`Next ${view}`}
            icon={<CaretRight aria-hidden />}
            onPress={onNext}
          />
          <Button variant="secondary" size="sm" onPress={onToday}>
            Today
          </Button>
          {onAdd && (
            <IconButton
              variant="primary"
              size="sm"
              aria-label="New event"
              icon={<Plus aria-hidden />}
              onPress={onAdd}
              className="press-scale"
            />
          )}
        </div>
      </div>
    </div>
  );
}

// Side-by-side lanes for overlapping timed events of one day.
type Seg = { e: AgendaEventData; s: number; en: number };
// The part of a timed event that falls on day `d`, in minutes (clipped at midnight).
const segment = (e: AgendaEventData, d: CalendarDate): Seg => ({
  e,
  s: isSameDay(toCalendarDate(e.start), d) ? minutes(e.start) : 0,
  en: isSameDay(toCalendarDate(e.end), d) ? minutes(e.end) : 1440,
});
function lanes(segs: Seg[]) {
  const out: { e: AgendaEventData; s: number; en: number; lane: number; of: number }[] = [];
  let cluster: { e: AgendaEventData; s: number; en: number; lane: number }[] = [];
  let ends: number[] = [];
  let clusterEnd = -1;
  const flush = () => {
    const of = Math.max(...cluster.map((c) => c.lane)) + 1;
    for (const c of cluster) out.push({ ...c, of });
    cluster = [];
    ends = [];
  };
  for (const { e, s, en } of [...segs].sort((a, b) => a.s - b.s)) {
    if (s >= clusterEnd && cluster.length) flush();
    let lane = ends.findIndex((x) => x <= s);
    if (lane < 0) lane = ends.length;
    ends[lane] = en;
    cluster.push({ e, s, en, lane });
    clusterEnd = Math.max(clusterEnd, en);
  }
  if (cluster.length) flush();
  return out;
}

export interface AgendaProps {
  /** Figma "View": day, week or month. */
  view?: AgendaView;
  defaultView?: AgendaView;
  onViewChange?: (view: AgendaView) => void;
  /** Any date inside the visible day, week or month. */
  date?: CalendarDate;
  defaultDate?: CalendarDate;
  onDateChange?: (date: CalendarDate) => void;
  events?: AgendaEventData[];
  /** Figma "All-day section": the row of all-day events in day and week view. Default true. */
  AllDaySection?: boolean;
  /** Figma "Current time": the red line on today's column. Default true. */
  showCurrentTime?: boolean;
  /** The current moment, for the time line, today marker and past events. Default: the real time, updated every minute. Pin it in tests and stories. */
  now?: CalendarDateTime;
  /** Figma "State = selected". */
  selectedEventId?: string | null;
  onSelectedEventIdChange?: (id: string | null) => void;
  /** First hour in view when the time grid opens (the grid scrolls through all 24 hours). Default 8. */
  startHour?: number;
  /** Delete or Backspace on a focused event. The consumer removes it from `events`. */
  onEventDelete?: (id: string) => void;
  /** Alt + arrows on a focused event: moved by `slotMinutes` (Up / Down) or a day (Left / Right); Alt + Shift + Up / Down resizes the end. Receives the changed event; `events` stays the source of truth. */
  onEventChange?: (event: AgendaEventData) => void;
  /** Step of keyboard and pointer moves and resizes, in minutes. Default 15. Pointer drag (move within and across days, resize by the bottom edge) is on whenever `onEventChange` is set. */
  slotMinutes?: number;
  /** Adding events: drag over empty time in the day or week grid to draw one (a click makes a one-hour event), or press the "New event" button in the header. Receives the range; the consumer adds the event to `events`. */
  onEventCreate?: (range: { start: CalendarDateTime; end: CalendarDateTime }) => void;
  /** Events shown per month cell before "N more". Default 2. */
  maxEventsPerCell?: number;
  firstDayOfWeek?: 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';
  /** Name of the application region. */
  'aria-label'?: string;
  className?: string;
}

const heading = (locale: string, view: AgendaView, d: CalendarDate) =>
  new DateFormatter(
    locale,
    view === 'day'
      ? { weekday: 'short', month: 'long', day: 'numeric', timeZone: 'UTC' }
      : { month: 'long', year: 'numeric', timeZone: 'UTC' },
  ).format(d.toDate('UTC'));

/** Day, week and month calendar with events, an all-day section and a current-time line. */
export function Agenda({
  view: viewProp,
  defaultView = 'week',
  onViewChange,
  date: dateProp,
  defaultDate,
  onDateChange,
  events = [],
  AllDaySection = true,
  showCurrentTime = true,
  now: nowProp,
  onEventDelete,
  onEventChange,
  onEventCreate,
  slotMinutes = 15,
  selectedEventId,
  onSelectedEventIdChange,
  startHour = 8,
  maxEventsPerCell = 2,
  firstDayOfWeek,
  'aria-label': ariaLabel = 'Calendar',
  className = '',
}: AgendaProps) {
  const { locale } = useLocale();
  const [clock, setClock] = useState(() => toCalendarDateTime(getNow(getLocalTimeZone())));
  useEffect(() => {
    if (nowProp) return;
    const t = setInterval(() => setClock(toCalendarDateTime(getNow(getLocalTimeZone()))), 60_000);
    return () => clearInterval(t);
  }, [nowProp]);
  const now = nowProp ?? clock;
  const todayDate = toCalendarDate(now);
  const [view, setView] = useControlled(viewProp, defaultView, onViewChange);
  const [date, setDate] = useControlled(dateProp, defaultDate ?? todayDate, onDateChange);
  const [selected, setSelected] = useControlled<string | null>(selectedEventId, null, onSelectedEventIdChange);
  const step = (n: number) =>
    setDate(view === 'month' ? date.add({ months: n }) : date.add({ days: view === 'week' ? 7 * n : n }));
  const pick = (id: string) => (on: boolean) => {
    if (!justDragged.current) setSelected(on ? id : null);
  };
  const sel = (e: AgendaEventData) => selected === e.id;

  const rootRef = useRef<HTMLElement>(null);
  const refocus = useRef<string | null>(null);
  const [status, setStatus] = useState('');
  // Moving to another day remounts the button; put focus back once `events` has updated.
  useEffect(() => {
    if (refocus.current)
      rootRef.current?.querySelector<HTMLElement>(`[data-agenda-event="${CSS.escape(refocus.current)}"]`)?.focus();
    refocus.current = null;
  });
  // A dropped event settles into its new slot with a small overshoot.
  const landing = useRef<string | null>(null);
  useLayoutEffect(() => {
    const id = landing.current;
    landing.current = null;
    if (!id || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    rootRef.current?.querySelector<HTMLElement>(`[data-agenda-event="${CSS.escape(id)}"]`)?.animate(
      [
        { transform: 'scale(1.03)', boxShadow: 'var(--shadow-3)', zIndex: 2 },
        { transform: 'none', boxShadow: 'none', zIndex: 2 },
      ],
      { duration: 480, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
    );
  });

  const onKeyDown = (ev: KeyboardEvent<HTMLElement>) => {
    const active = document.activeElement as HTMLElement;
    const id = active?.dataset.agendaEvent;
    const e = events.find((x) => x.id === id);
    if (e && (ev.key === 'Delete' || ev.key === 'Backspace') && onEventDelete) {
      ev.preventDefault();
      onEventDelete(e.id);
      setStatus(`${e.title} deleted`);
      return;
    }
    if (e && ev.altKey && onEventChange && ev.key.startsWith('Arrow')) {
      ev.preventDefault();
      const vertical = ev.key === 'ArrowUp' || ev.key === 'ArrowDown';
      const sign = ev.key === 'ArrowUp' || ev.key === 'ArrowLeft' ? -1 : 1;
      let next: AgendaEventData | null = null;
      if (vertical && isTimed(e)) {
        const m = { minutes: sign * slotMinutes };
        const end = (e.end as CalendarDateTime).add(m);
        if (ev.shiftKey)
          next = end.compare((e.start as CalendarDateTime).add({ minutes: slotMinutes })) >= 0 ? { ...e, end } : null;
        else next = { ...e, start: (e.start as CalendarDateTime).add(m), end };
      } else if (!vertical) {
        next = { ...e, start: e.start.add({ days: sign }), end: e.end.add({ days: sign }) };
      }
      if (next) {
        refocus.current = e.id;
        onEventChange(next);
        setStatus(
          `${next.title}, ${label(next, hm).replace(`${next.title}, `, '')}, ${new DateFormatter(locale, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(toCalendarDate(next.start).toDate('UTC'))}`,
        );
      }
      return;
    }
    // Arrow keys move focus between events in document order.
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
    if (!dir) return;
    const all = [...ev.currentTarget.querySelectorAll<HTMLElement>('[data-agenda-event]')];
    const i = all.indexOf(active);
    if (i < 0) return;
    ev.preventDefault();
    all[Math.min(all.length - 1, Math.max(0, i + dir))].focus();
  };

  const gridRef = useRef<HTMLDivElement>(null);
  const colsRef = useRef<HTMLDivElement>(null);
  const justDragged = useRef(false);
  const [drag, setDrag] = useState<{ id: string; start: CalendarDateTime; end: CalendarDateTime } | null>(null);
  const NEW = '\u0000new'; // drag id of an event being drawn
  const hm = useTime();

  // Pointer drag: move (within a day and across days) or resize by the bottom edge. Snaps to `slotMinutes`; commits through onEventChange on release, Escape cancels.
  // shortcut: no auto-scroll while dragging past the edge of the visible hours, add if long drags are needed.
  const onGridPointerDown = (ev: React.PointerEvent<HTMLDivElement>) => {
    const btn = (ev.target as HTMLElement).closest<HTMLElement>('[data-agenda-event]');
    const e = events.find((x) => x.id === btn?.dataset.agendaEvent);
    if (!btn && onEventCreate && ev.button === 0 && colsRef.current?.contains(ev.target as Node))
      return startCreate(ev);
    if (
      !onEventChange ||
      !btn ||
      !e ||
      !isTimed(e) ||
      ev.button !== 0 ||
      !isSameDay(toCalendarDate(e.start), toCalendarDate(e.end))
    )
      return;
    const resize = !!(ev.target as HTMLElement).closest('[data-agenda-resize]');
    const minAt = (y: number) => ((y - colsRef.current!.getBoundingClientRect().top) / HOUR) * 60;
    const snap = (m: number) => Math.round(m / slotMinutes) * slotMinutes;
    const startMin = minutes(e.start);
    const dur = minutes(e.end) - startMin;
    const grab = minAt(ev.clientY) - startMin;
    const x0 = ev.clientX,
      y0 = ev.clientY;
    let moved = false;
    let next: { start: CalendarDateTime; end: CalendarDateTime } | null = null;
    const at = (d: CalendarDate, m: number) => toCalendarDateTime(d).set({ hour: Math.floor(m / 60), minute: m % 60 });
    const move = (m: PointerEvent) => {
      if (!moved && Math.hypot(m.clientX - x0, m.clientY - y0) < 4) return;
      moved = true;
      const r = colsRef.current!.getBoundingClientRect();
      const col = Math.min(
        visible.length - 1,
        Math.max(0, Math.floor(((m.clientX - r.left) / r.width) * visible.length)),
      );
      const day = resize ? toCalendarDate(e.start) : visible[col];
      if (resize) {
        const end = Math.min(1439, Math.max(startMin + slotMinutes, snap(minAt(m.clientY))));
        next = { start: at(day, startMin), end: at(day, end) };
      } else {
        const s = Math.min(1439 - dur, Math.max(0, snap(minAt(m.clientY) - grab)));
        next = { start: at(day, s), end: at(day, s + dur) };
      }
      setDrag({ id: e.id, ...next });
    };
    const finish = (commit: boolean) => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', cancel);
      removeEventListener('keydown', key);
      setDrag(null);
      if (!moved) return;
      justDragged.current = true; // the release also reads as a press: do not toggle selection
      setTimeout(() => {
        justDragged.current = false;
      });
      if (commit && next && (next.start.compare(e.start) !== 0 || next.end.compare(e.end) !== 0)) {
        refocus.current = e.id;
        landing.current = e.id;
        onEventChange({ ...e, ...next });
        setStatus(
          `${e.title}, ${hm(next.start)} to ${hm(next.end)}, ${new DateFormatter(locale, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(toCalendarDate(next.start).toDate('UTC'))}`,
        );
      }
    };
    const up = () => finish(true);
    const cancel = () => finish(false);
    const key = (k: globalThis.KeyboardEvent) => {
      if (k.key === 'Escape') finish(false);
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', cancel);
    addEventListener('keydown', key);
  };
  // Draw a new event over empty time: the range follows the pointer from where it went down, snapped to `slotMinutes`.
  const startCreate = (ev: React.PointerEvent<HTMLDivElement>) => {
    const r0 = colsRef.current!.getBoundingClientRect();
    const day =
      visible[
        Math.min(visible.length - 1, Math.max(0, Math.floor(((ev.clientX - r0.left) / r0.width) * visible.length)))
      ];
    const minAt = (y: number) => ((y - colsRef.current!.getBoundingClientRect().top) / HOUR) * 60;
    const clamp = (m: number) => Math.min(1439, Math.max(0, m));
    const anchor = clamp(Math.floor(minAt(ev.clientY) / slotMinutes) * slotMinutes);
    const at = (m: number) => toCalendarDateTime(day).set({ hour: Math.floor(m / 60), minute: m % 60 });
    const y0 = ev.clientY;
    let moved = false;
    let range = { start: at(anchor), end: at(clamp(anchor + 60)) };
    const move = (m: PointerEvent) => {
      if (!moved && Math.abs(m.clientY - y0) < 4) return;
      moved = true;
      const cur = clamp(Math.round(minAt(m.clientY) / slotMinutes) * slotMinutes);
      const a = Math.min(anchor, cur),
        b = Math.max(anchor + slotMinutes, cur);
      range = { start: at(a), end: at(clamp(b)) };
      setDrag({ id: NEW, ...range });
    };
    const finish = (commit: boolean) => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', cancel);
      removeEventListener('keydown', key);
      setDrag(null);
      if (commit) {
        onEventCreate!(range);
        setStatus(`New event, ${hm(range.start)} to ${hm(range.end)}`);
      }
    };
    const up = () => finish(true);
    const cancel = () => finish(false);
    const key = (k: globalThis.KeyboardEvent) => {
      if (k.key === 'Escape') finish(false);
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', cancel);
    addEventListener('keydown', key);
  };
  // Header button: one hour at the next free slot of the visible day (today if it is visible, else the first visible day at startHour).
  const addFromHeader = () => {
    const day = view === 'month' ? date : (visible.find((d) => isSameDay(d, todayDate)) ?? visible[0]);
    const base = isSameDay(day, todayDate) ? Math.ceil(minutes(now) / slotMinutes) * slotMinutes : startHour * 60;
    const s = Math.min(base, 1380);
    const at = (m: number) => toCalendarDateTime(day).set({ hour: Math.floor(m / 60), minute: m % 60 });
    onEventCreate!({ start: at(s), end: at(Math.min(1439, s + 60)) });
    setStatus(`New event, ${hm(at(s))}`);
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll back to the start hour whenever the view changes.
  useEffect(() => {
    if (gridRef.current) gridRef.current.scrollTop = startHour * HOUR - 24;
  }, [view, startHour]);

  const first =
    view === 'month'
      ? startOfWeek(startOfMonth(date), locale, firstDayOfWeek)
      : startOfWeek(date, locale, firstDayOfWeek);
  const visible = view === 'day' ? [date] : view === 'week' ? days(first, 7) : [];
  const dayNames = days(first, 7);
  const weeks =
    view === 'month'
      ? Array.from({ length: Math.ceil(startOfMonth(date).add({ months: 1 }).compare(first) / 7) }, (_, i) =>
          days(first.add({ weeks: i }), 7),
        )
      : [];
  const cols = { gridTemplateColumns: `${GUTTER}px repeat(${visible.length}, minmax(0, 1fr))` };
  const allDay = events.filter((e) => !isTimed(e));
  const nowVisible = showCurrentTime && visible.some((d) => isSameDay(d, todayDate));
  const hourLabel = (h: number) => hm(new CalendarDateTime(2000, 1, 1, h));

  return (
    <I18nProvider locale={locale}>
      <section
        ref={rootRef}
        role="application"
        aria-label={ariaLabel}
        onKeyDown={onKeyDown}
        className={`flex w-full flex-col overflow-hidden rounded-(--shape-agenda-container) border border-secondary bg-primary text-primary ${className}`}
      >
        <span role="status" aria-live="polite" className="sr-only">
          {status}
        </span>
        <AgendaHeader
          heading={heading(locale, view, date)}
          view={view}
          onViewChange={setView}
          onPrevious={() => step(-1)}
          onNext={() => step(1)}
          onToday={() => setDate(todayDate)}
          onAdd={onEventCreate ? addFromHeader : undefined}
        />
        {view !== 'month' ? (
          <>
            <div className="grid border-b border-secondary" style={cols}>
              <div />
              {visible.map((d) => (
                <AgendaDayHeader
                  key={d.toString()}
                  date={d}
                  isToday={isSameDay(d, todayDate)}
                  isWeekend={isWeekend(d, locale)}
                />
              ))}
            </div>
            {AllDaySection && (
              <div
                className="relative grid border-b border-secondary py-4"
                style={{ ...cols, gridAutoRows: 24, rowGap: 4, minHeight: 64 }}
              >
                <span className="col-start-1 row-start-1 pr-8 text-right text-c2 text-tertiary">all-day</span>
                {visible.map((d, i) => (
                  <div
                    key={d.toString()}
                    aria-hidden
                    style={{
                      gridColumn: i + 2,
                      gridRow: `1 / span ${Math.max(2, allDay.filter((e) => visible.some((x) => covers(e, x))).length)}`,
                    }}
                    className={`-my-4 border-l border-secondary ${isWeekend(d, locale) ? 'bg-secondary' : ''}`}
                  />
                ))}
                <ul className="contents">
                  {allDay
                    .filter((e) => visible.some((d) => covers(e, d)))
                    .map((e, row) => {
                      const idx = visible.map((d, i) => (covers(e, d) ? i : -1)).filter((i) => i >= 0);
                      return (
                        <li
                          key={e.id}
                          className="mx-3 flex min-w-0"
                          style={{ gridColumn: `${idx[0] + 2} / span ${idx.length}`, gridRow: row + 1 }}
                        >
                          <AgendaAllDayEvent event={e} isSelected={sel(e)} onChange={pick(e.id)} className="w-full" />
                        </li>
                      );
                    })}
                </ul>
              </div>
            )}
            <div ref={gridRef} className="h-400 overflow-y-auto overscroll-contain">
              <div
                className={`relative ${onEventChange || onEventCreate ? 'touch-none select-none' : ''}`}
                style={{ height: 24 * HOUR }}
                onPointerDownCapture={onGridPointerDown}
              >
                <div aria-hidden className="absolute inset-0 grid" style={cols}>
                  <div />
                  {visible.map((d) => (
                    <div
                      key={d.toString()}
                      className={`border-l border-secondary ${isWeekend(d, locale) ? 'bg-secondary' : ''}`}
                    />
                  ))}
                </div>
                {Array.from({ length: 23 }, (_, i) => i + 1).map((h) => (
                  <div key={h} aria-hidden className="absolute inset-x-0" style={{ top: h * HOUR }}>
                    <span className="absolute -top-8 w-64 pr-8 text-right whitespace-nowrap text-c2 text-tertiary">
                      {hourLabel(h)}
                    </span>
                    <div className="ml-64 h-px bg-(--border-color-secondary)" />
                  </div>
                ))}
                <div
                  ref={colsRef}
                  className={`absolute inset-y-0 right-0 grid ${onEventCreate ? 'cursor-cell' : ''}`}
                  style={{ left: GUTTER, gridTemplateColumns: `repeat(${visible.length}, minmax(0, 1fr))` }}
                >
                  {visible.map((d) => (
                    <ul key={d.toString()} aria-label={heading(locale, 'day', d)} className="relative">
                      {lanes(events.filter((e) => isTimed(e) && covers(e, d)).map((e) => segment(e, d))).map(
                        ({ e, s, en, lane, of }) => {
                          const top = (s / 60) * HOUR;
                          const height = Math.max(((en - s) / 60) * HOUR - 2, 22);
                          return (
                            <li key={e.id}>
                              <AgendaEvent
                                event={e}
                                short={en - s <= 30}
                                isSelected={sel(e)}
                                isPast={e.end.compare(now) < 0}
                                editable={!!onEventChange && isSameDay(toCalendarDate(e.start), toCalendarDate(e.end))}
                                isDragging={drag?.id === e.id}
                                onChange={pick(e.id)}
                                style={{
                                  top,
                                  height,
                                  left: `calc(${(lane / of) * 100}% + 3px)`,
                                  width: `calc(${100 / of}% - 6px)`,
                                }}
                              />
                            </li>
                          );
                        },
                      )}
                    </ul>
                  ))}
                  {drag &&
                    (() => {
                      const col = visible.findIndex((d) => isSameDay(d, toCalendarDate(drag.start)));
                      const ev = events.find((x) => x.id === drag.id);
                      const c = hues[ev?.color ?? 'blue'];
                      const top = (minutes(drag.start) / 60) * HOUR;
                      const height = Math.max(((minutes(drag.end) - minutes(drag.start)) / 60) * HOUR - 2, 22);
                      return col < 0 ? null : (
                        <div
                          aria-hidden
                          className="pointer-events-none absolute inset-y-0"
                          style={{ left: `${(col / visible.length) * 100}%`, width: `${100 / visible.length}%` }}
                        >
                          {drag.id === NEW || !ev ? (
                            <div
                              className={`absolute flex flex-col rounded-(--shape-agenda-event-container) border-2 border-dashed bg-primary/70 px-8 py-4 motion-safe:transition-[top,height] motion-safe:duration-100 ${c.dash.split(' ')[0]}`}
                              style={{ top, height, left: 3, right: 3 }}
                            >
                              <span className={`truncate text-c2 font-medium ${c.time}`}>
                                {hm(drag.start)} – {hm(drag.end)}
                              </span>
                            </div>
                          ) : (
                            // The carried copy: lifted above the grid, it snaps from slot to slot on a short spring and shows the time it would land on.
                            <motion.div
                              initial={{ scale: 1 }}
                              animate={{ scale: 1.03 }}
                              transition={{ type: 'spring', duration: 0.14, bounce: 0 }}
                              className={cx(
                                'absolute z-2 flex flex-col gap-2 overflow-hidden rounded-(--shape-agenda-event-container) border-l-3 px-8 py-4 shadow-3',
                                'motion-safe:transition-[top,height] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.34,1.3,0.64,1)]',
                                c.fill.split(' ').slice(0, 2).join(' '),
                              )}
                              style={{ top, height, left: 3, right: 3 }}
                            >
                              <span className={`truncate text-p3 font-medium ${c.title}`}>{ev.title}</span>
                              <span className={`truncate text-c2 tabular-nums ${c.time}`}>
                                {hm(drag.start)} – {hm(drag.end)}
                              </span>
                            </motion.div>
                          )}
                        </div>
                      );
                    })()}
                </div>
                {nowVisible && <AgendaCurrentTime time={hm(now)} style={{ top: (minutes(now) / 60) * HOUR - 10 }} />}
              </div>
            </div>
          </>
        ) : (
          <div role="grid" aria-label={heading(locale, 'month', date)}>
            <div role="row" className="grid grid-cols-7 border-b border-secondary py-8">
              {dayNames.map((d) => (
                <span key={d.toString()} role="columnheader" className="text-center text-c2 text-secondary">
                  {new DateFormatter(locale, { weekday: 'short', timeZone: 'UTC' }).format(d.toDate('UTC'))}
                </span>
              ))}
            </div>
            {weeks.map((week) => (
              <div key={week[0].toString()} role="row" className="grid grid-cols-7">
                {week.map((d) => {
                  const dayEvents = events
                    .filter((e) => covers(e, d))
                    .sort((a, b) => Number(isTimed(a)) - Number(isTimed(b)) || minutes(a.start) - minutes(b.start));
                  return (
                    <AgendaMonthCell
                      key={d.toString()}
                      date={d}
                      isToday={isSameDay(d, todayDate)}
                      isOutside={d.month !== date.month}
                      isWeekend={isWeekend(d, locale)}
                      hidden={dayEvents.length - maxEventsPerCell}
                      onMore={() => {
                        setDate(d);
                        setView('day');
                      }}
                    >
                      {dayEvents.slice(0, maxEventsPerCell).map((e) => (
                        <li key={e.id}>
                          {isTimed(e) ? (
                            <AgendaMonthEvent event={e} isSelected={sel(e)} onChange={pick(e.id)} />
                          ) : (
                            <AgendaAllDayEvent event={e} isSelected={sel(e)} onChange={pick(e.id)} className="w-full" />
                          )}
                        </li>
                      ))}
                    </AgendaMonthCell>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </section>
    </I18nProvider>
  );
}

Agenda.Header = AgendaHeader;
Agenda.Event = AgendaEvent;
Agenda.AllDayEvent = AgendaAllDayEvent;
Agenda.MonthEvent = AgendaMonthEvent;
Agenda.DayHeader = AgendaDayHeader;
Agenda.MonthCell = AgendaMonthCell;
Agenda.CurrentTime = AgendaCurrentTime;
