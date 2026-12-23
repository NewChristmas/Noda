/** Agenda data model: event types, colours, time helpers and the lane layout of overlapping events. */
import { useMemo, useState } from 'react';
import { useLocale } from 'react-aria-components';
import {
  type CalendarDate,
  type CalendarDateTime,
  DateFormatter,
  isSameDay,
  toCalendarDate,
} from '@internationalized/date';
import type { AgendaView, AgendaColor, AgendaStatus } from './Agenda';
import type { Translate } from '../../locales/types';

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
export const hues: Record<AgendaColor, Hue> = {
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

export const HOUR = 40; // px per hour in the time grid
export const GUTTER = 64; // px, hour labels
export const isTimed = (e: AgendaEventData) => 'hour' in e.start;
export const minutes = (d: CalendarDate | CalendarDateTime) => ('hour' in d ? d.hour * 60 + d.minute : 0);
type Time = (d: CalendarDate | CalendarDateTime) => string;
/** Time labels in the active locale (12 or 24 hour clock). Wall-clock values are formatted in UTC so DST never shifts them. */
export function useTime(): Time {
  const { locale } = useLocale();
  return useMemo(() => {
    const f = new DateFormatter(locale, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
    return (d) => ('hour' in d ? f.format(d.toDate('UTC')) : '');
  }, [locale]);
}
export const label = (e: AgendaEventData, hm: Time, t: Translate) =>
  `${e.title}, ${isTimed(e) ? t('agenda.timeRange', { start: hm(e.start), end: hm(e.end) }) : t('agenda.allDay')}`;
export const days = (from: CalendarDate, n: number) => Array.from({ length: n }, (_, i) => from.add({ days: i }));
export const covers = (e: AgendaEventData, d: CalendarDate) =>
  toCalendarDate(e.start).compare(d) <= 0 && toCalendarDate(e.end).compare(d) >= 0;

export function useControlled<T>(value: T | undefined, initial: T, onChange?: (v: T) => void) {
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

type Seg = { e: AgendaEventData; s: number; en: number };
// The part of a timed event that falls on day `d`, in minutes (clipped at midnight).
export const segment = (e: AgendaEventData, d: CalendarDate): Seg => ({
  e,
  s: isSameDay(toCalendarDate(e.start), d) ? minutes(e.start) : 0,
  en: isSameDay(toCalendarDate(e.end), d) ? minutes(e.end) : 1440,
});
export function lanes(segs: Seg[]) {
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

export const heading = (locale: string, view: AgendaView, d: CalendarDate) =>
  new DateFormatter(
    locale,
    view === 'day'
      ? { weekday: 'short', month: 'long', day: 'numeric', timeZone: 'UTC' }
      : { month: 'long', year: 'numeric', timeZone: 'UTC' },
  ).format(d.toDate('UTC'));

/** Day, week and month calendar with events, an all-day section and a current-time line. */
