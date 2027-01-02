import { fromAbsolute, getDayOfWeek, toCalendarDate, toZoned, type CalendarDate } from '@internationalized/date';
import { plainSpaces } from '../../utils/plainSpaces';

export type Unit = 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';
/** Distance between two lines of the axis. */
export interface Step {
  unit: Unit;
  count: number;
}
export interface Zone {
  timeZone: string;
  locale: string;
}

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** Months and years are averages: good enough to choose a step, never used to place a line. */
const ms: Record<Unit, number> = {
  second: SECOND,
  minute: MINUTE,
  hour: HOUR,
  day: DAY,
  week: 7 * DAY,
  month: 30.4 * DAY,
  year: 365.25 * DAY,
};
const counts: [Unit, number[]][] = [
  ['second', [1, 5, 10, 15, 30]],
  ['minute', [1, 2, 5, 10, 15, 30]],
  ['hour', [1, 2, 3, 6, 12]],
  ['day', [1, 2]],
  ['week', [1, 2]],
  ['month', [1, 2, 3, 6]],
  ['year', [1, 2, 5, 10, 50, 100]],
];
const steps: Step[] = counts.flatMap(([unit, list]) => list.map((count) => ({ unit, count })));

/** The smallest step with no more than `max` lines in `span` milliseconds. */
export const chooseStep = (span: number, max: number): Step =>
  steps.find(({ unit, count }) => span / (ms[unit] * count) <= max) ?? steps.at(-1)!;

/** The axis shows times of a day, not dates. */
export const isClock = ({ unit }: Step) => unit === 'second' || unit === 'minute' || unit === 'hour';

/** Moments of the axis from `start` to `end`, on round times and dates of the time zone. */
export function ticks(start: number, end: number, step: Step, { timeZone, locale }: Zone): number[] {
  const found: number[] = [];
  const add = (time: number) => {
    if (time >= start && time <= end) found.push(time);
  };
  const at = (date: CalendarDate) => toZoned(date, timeZone).toDate().getTime();
  const first = toCalendarDate(fromAbsolute(start, timeZone));
  const { unit, count } = step;

  if (isClock(step)) {
    // Every day starts anew from midnight, so a change of the clocks doesn't move the lines of the next day.
    const size = ms[unit] * count;
    for (let day = first; at(day) <= end; day = day.add({ days: 1 })) {
      const [midnight, next] = [at(day), at(day.add({ days: 1 }))];
      const from = Math.max(0, Math.ceil((start - midnight) / size));
      for (let i = from; midnight + i * size < next && midnight + i * size <= end; i++) add(midnight + i * size);
    }
    return found;
  }

  const origin =
    unit === 'day'
      ? // Every other day is counted from one fixed day, so the lines stay when the start moves.
        first.subtract({ days: Math.floor(at(first) / DAY) % count })
      : unit === 'week'
        ? first.subtract({ days: getDayOfWeek(first, locale) })
        : unit === 'month'
          ? first.set({ day: 1, month: first.month - ((first.month - 1) % count) })
          : first.set({ day: 1, month: 1, year: first.year - (first.year % count) });
  const key = `${unit}s` as const;
  for (let i = 0; ; i++) {
    const time = at(origin.add({ [key]: i * count }));
    if (time > end) return found;
    add(time);
  }
}

/** The closest lines around a time: where the axis starts and ends when the app doesn't say. */
export function around(start: number, end: number, zone: Zone): [number, number] {
  const step = chooseStep(Math.max(end - start, SECOND), 8);
  // Twice the step: a month or a day can be longer than its average.
  const size = 2 * ms[step.unit] * step.count;
  const from = ticks(start - size, start, step, zone).at(-1) ?? start;
  const to = ticks(end, end + size, step, zone)[0] ?? end;
  return [from, to > from ? to : from + size];
}

/** Writes times and ranges. One per component, because the formatters are slow to make. */
export function timeFormat({ timeZone, locale }: Zone) {
  const cache = new Map<string, Intl.DateTimeFormat>();
  const use = (options: Intl.DateTimeFormatOptions) => {
    const key = JSON.stringify(options);
    const format = cache.get(key) ?? new Intl.DateTimeFormat(locale, { ...options, timeZone });
    cache.set(key, format);
    return format;
  };
  const clock = { hour: 'numeric', minute: '2-digit' } as const;
  const date = { month: 'short', day: 'numeric' } as const;
  const midnight = (time: number) => {
    const { hour, minute, second } = fromAbsolute(time, timeZone);
    return hour + minute + second === 0;
  };

  return {
    /** Text at a line of the axis. Midnight is written as the new date. */
    tick(time: number, step: Step) {
      const { month } = fromAbsolute(time, timeZone);
      const options: Intl.DateTimeFormatOptions =
        step.unit === 'year' || (step.unit === 'month' && month === 1)
          ? { year: 'numeric' }
          : step.unit === 'month'
            ? { month: 'short' }
            : !isClock(step) || midnight(time)
              ? date
              : step.unit === 'second'
                ? { ...clock, second: '2-digit' }
                : clock;
      return plainSpaces(use(options).format(time));
    },
    /** “10:02 – 10:14 AM”. Whole days are written as dates, and midnight at the end belongs to the day before. */
    range(start: number, end: number) {
      if (midnight(start) && midnight(end) && end > start) return plainSpaces(use(date).formatRange(start, end - 1));
      const day = (time: number) => toCalendarDate(fromAbsolute(time, timeZone)).toString();
      const long = day(start) !== day(end) ? date : undefined;
      // Within a minute both ends would read the same.
      const short = end - start < MINUTE ? ({ second: '2-digit' } as const) : undefined;
      return plainSpaces(use({ ...long, ...clock, ...short }).formatRange(start, end));
    },
    /** A moment on its own: the start of what still goes on. */
    moment: (time: number, withDate: boolean) =>
      plainSpaces(use(midnight(time) ? date : withDate ? { ...date, ...clock } : clock).format(time)),
    /** “12 min”, “1 hr 4 min”, “5 days”. */
    duration(length: number) {
      const unit = (value: number, name: 'second' | 'minute' | 'hour' | 'day') =>
        plainSpaces(
          new Intl.NumberFormat(locale, {
            style: 'unit',
            unit: name,
            unitDisplay: name === 'day' ? 'long' : 'short',
          }).format(value),
        );
      const pair = (big: 'minute' | 'hour' | 'day', small: 'second' | 'minute' | 'hour') => {
        // Rounded first, or 59.9 minutes would read as “60 min”.
        const total = Math.round(length / ms[small]);
        const size = ms[big] / ms[small];
        const [whole, rest] = [Math.floor(total / size), total % size];
        return [whole > 0 && unit(whole, big), rest > 0 && unit(rest, small)].filter(Boolean).join(' ');
      };
      if (length < 59.5 * SECOND) return unit(Math.round(length / SECOND), 'second');
      if (length < 10 * MINUTE) return pair('minute', 'second');
      if (length < DAY - MINUTE / 2) return pair('hour', 'minute');
      // The night the clocks change is not a part of a day.
      return length < 3 * DAY ? pair('day', 'hour') : unit(Math.round(length / DAY), 'day');
    },
  };
}
