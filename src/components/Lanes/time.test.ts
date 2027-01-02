import { expect, test } from 'vitest';
import { around, chooseStep, ticks, timeFormat } from './time';

const utc = { timeZone: 'UTC', locale: 'en-US' };
const berlin = { timeZone: 'Europe/Berlin', locale: 'de-DE' };
const iso = (times: number[]) => times.map((time) => new Date(time).toISOString().slice(0, 16));
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

test('the step grows with the time', () => {
  expect(chooseStep(60_000, 6)).toEqual({ unit: 'second', count: 10 });
  expect(chooseStep(HOUR, 6)).toEqual({ unit: 'minute', count: 10 });
  expect(chooseStep(30 * DAY, 6)).toEqual({ unit: 'week', count: 1 });
  expect(chooseStep(1e15, 1)).toEqual({ unit: 'year', count: 100 });
});

test('lines stand on round times of the zone', () => {
  const start = Date.UTC(2027, 0, 4, 10, 7);
  expect(iso(ticks(start, start + HOUR, { unit: 'minute', count: 30 }, utc))).toEqual([
    '2027-01-04T10:30',
    '2027-01-04T11:00',
  ]);
  // Midnight in Berlin.
  expect(iso(ticks(start, start + DAY, { unit: 'day', count: 1 }, berlin))).toEqual(['2027-01-04T23:00']);
});

test('weeks start on the day of the locale', () => {
  const [start, end] = [Date.UTC(2027, 0, 1), Date.UTC(2027, 0, 13)];
  const week = { unit: 'week', count: 1 } as const;
  expect(iso(ticks(start, end, week, utc))).toEqual(['2027-01-03T00:00', '2027-01-10T00:00']);
  expect(iso(ticks(start, end, week, { ...utc, locale: 'de-DE' }))).toEqual(['2027-01-04T00:00', '2027-01-11T00:00']);
});

test('the change of the clocks does not move the lines', () => {
  // March 28, 2027 has 23 hours in Berlin.
  const lines = ticks(Date.UTC(2027, 2, 27, 23), Date.UTC(2027, 2, 29, 22), { unit: 'day', count: 1 }, berlin);
  expect(iso(lines)).toEqual(['2027-03-27T23:00', '2027-03-28T22:00', '2027-03-29T22:00']);
  const halves = ticks(Date.UTC(2027, 2, 27, 23), Date.UTC(2027, 2, 29, 0), { unit: 'hour', count: 12 }, berlin);
  expect(iso(halves)).toEqual(['2027-03-27T23:00', '2027-03-28T11:00', '2027-03-28T22:00']);
});

test('months and quarters', () => {
  const [start, end] = [Date.UTC(2027, 1, 5), Date.UTC(2027, 9, 2)];
  expect(iso(ticks(start, end, { unit: 'month', count: 3 }, utc))).toEqual([
    '2027-04-01T00:00',
    '2027-07-01T00:00',
    '2027-10-01T00:00',
  ]);
});

test('the axis starts and ends on lines around the work', () => {
  expect(iso(around(Date.UTC(2027, 0, 4, 10, 2), Date.UTC(2027, 0, 4, 10, 48), utc))).toEqual([
    '2027-01-04T10:00',
    '2027-01-04T10:50',
  ]);
  const [from, to] = around(5, 5, utc);
  expect(to).toBeGreaterThan(from);
});

test('texts of times', () => {
  const format = timeFormat(utc);
  const at = (...time: [number, number, number, number?, number?]) => Date.UTC(...time);
  expect(format.range(at(2027, 0, 4, 10, 2), at(2027, 0, 4, 10, 14))).toBe('10:02 – 10:14 AM');
  // The plan ends at the midnight after Friday, and reads as Friday.
  expect(format.range(at(2027, 0, 4), at(2027, 0, 9))).toBe('Jan 4 – 8');
  expect(format.range(at(2027, 0, 4), at(2027, 0, 5))).toBe('Jan 4');
  expect(format.tick(at(2027, 0, 5), { unit: 'hour', count: 6 })).toBe('Jan 5');
  expect(format.tick(at(2027, 0, 1), { unit: 'month', count: 1 })).toBe('2027');
});

test('lengths in two units at most', () => {
  const { duration } = timeFormat(utc);
  expect(duration(0)).toBe('0 sec');
  expect(duration(59_900)).toBe('1 min');
  expect(duration(75_000)).toBe('1 min 15 sec');
  expect(duration(12 * 60_000)).toBe('12 min');
  expect(duration(64 * 60_000)).toBe('1 hr 4 min');
  expect(duration(36 * HOUR)).toBe('1 day 12 hr');
  expect(duration(26 * DAY + HOUR)).toBe('26 days');
});
