import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { motion } from 'motion/react';
import { useMessages } from '../LocaleProvider/useMessages';
import { MoveMenu } from '../Menu/MoveMenu';
import { cx } from '../../utils/cx';
import { I18nProvider, useLocale } from 'react-aria-components';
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

import {
  type AgendaEventData,
  GUTTER,
  HOUR,
  covers,
  days,
  heading,
  hues,
  isTimed,
  label,
  lanes,
  minutes,
  segment,
  useControlled,
  useTime,
} from './agendaModel';
import {
  AgendaEvent,
  AgendaAllDayEvent,
  AgendaMonthEvent,
  AgendaDayHeader,
  AgendaCurrentTime,
  AgendaMonthCell,
  AgendaHeader,
  AgendaMoveButton,
} from './AgendaParts';
import { moveActions, resizeEvent, shiftEvent } from './agendaMoves';

export type { AgendaEventData } from './agendaModel';
export {
  AgendaEvent,
  AgendaAllDayEvent,
  AgendaMonthEvent,
  AgendaDayHeader,
  AgendaCurrentTime,
  AgendaMonthCell,
  AgendaHeader,
} from './AgendaParts';

export type AgendaView = 'day' | 'week' | 'month';
export type AgendaColor = 'blue' | 'green' | 'orange' | 'red' | 'purple';
export type AgendaStatus = 'confirmed' | 'unconfirmed' | 'declined';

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
  /** Alt + arrows on a focused event: moved by `slotMinutes` (Up / Down) or a day (Left / Right); Alt + Shift + Up / Down resizes the end. A screen reader also finds a "Move" button with the same steps next to each event. Receives the changed event; `events` stays the source of truth. */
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
  'aria-label': ariaLabelProp,
  className = '',
}: AgendaProps) {
  const t = useMessages();
  const ariaLabel = ariaLabelProp ?? t('agenda.label');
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

  /** A move by a step, from the keyboard or the menu. */
  const change = (next: AgendaEventData) => {
    onEventChange?.(next);
    setStatus(
      `${label(next, hm, t)}, ${new DateFormatter(locale, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(toCalendarDate(next.start).toDate('UTC'))}`,
    );
  };

  // One menu for all events: it stands next to the one being moved, wherever that is by now.
  const [movingId, setMovingId] = useState<string | null>(null);
  const [isMenuOpen, setMenuOpen] = useState(false);
  const moving = events.find((e) => e.id === movingId);
  const find = (attribute: string, id: string) =>
    rootRef.current?.querySelector<HTMLElement>(`[${attribute}="${CSS.escape(id)}"]`) ?? null;
  // biome-ignore lint/correctness/useExhaustiveDependencies: `find` only reads a ref.
  const movingRef = useMemo(
    () => ({
      get current() {
        return movingId === null ? null : find('data-agenda-event', movingId);
      },
    }),
    [movingId],
  );
  const steps = moving ? moveActions(moving, slotMinutes, t) : [];
  const moveButton = (e: AgendaEventData, style?: React.CSSProperties) =>
    onEventChange && (
      <AgendaMoveButton
        event={e}
        style={style}
        onPress={() => {
          setStatus('');
          setMovingId(e.id);
          setMenuOpen(true);
        }}
      />
    );

  const onKeyDown = (ev: KeyboardEvent<HTMLElement>) => {
    const active = document.activeElement as HTMLElement;
    const id = active?.dataset.agendaEvent;
    const e = events.find((x) => x.id === id);
    if (e && (ev.key === 'Delete' || ev.key === 'Backspace') && onEventDelete) {
      ev.preventDefault();
      onEventDelete(e.id);
      setStatus(t('agenda.deleted', { title: e.title }));
      return;
    }
    if (e && ev.altKey && onEventChange && ev.key.startsWith('Arrow')) {
      ev.preventDefault();
      const vertical = ev.key === 'ArrowUp' || ev.key === 'ArrowDown';
      const sign = ev.key === 'ArrowUp' || ev.key === 'ArrowLeft' ? -1 : 1;
      const next = !vertical
        ? shiftEvent(e, { days: sign })
        : ev.shiftKey
          ? resizeEvent(e, sign * slotMinutes, slotMinutes)
          : shiftEvent(e, { minutes: sign * slotMinutes });
      if (next) {
        refocus.current = e.id;
        change(next);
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
    if ((ev.target as HTMLElement).closest('[data-agenda-move]')) return;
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
          `${e.title}, ${t('agenda.timeRange', { start: hm(next.start), end: hm(next.end) })}, ${new DateFormatter(locale, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(toCalendarDate(next.start).toDate('UTC'))}`,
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
        setStatus(`${t('agenda.newEvent')}, ${t('agenda.timeRange', { start: hm(range.start), end: hm(range.end) })}`);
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
    setStatus(`${t('agenda.newEvent')}, ${hm(at(s))}`);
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
        {/* An open menu hides the page from screen readers, all but what has `data-live-announcer`. */}
        <span role="status" aria-live="polite" data-live-announcer className="sr-only">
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
            {/* Day view has no day header: the heading already names the date. The empty row keeps the divider. */}
            <div className="grid border-b border-secondary" style={cols}>
              {view === 'week' && (
                <>
                  <div />
                  {visible.map((d) => (
                    <AgendaDayHeader
                      key={d.toString()}
                      date={d}
                      isToday={isSameDay(d, todayDate)}
                      isWeekend={isWeekend(d, locale)}
                    />
                  ))}
                </>
              )}
            </div>
            {AllDaySection && (
              <div
                className="relative grid border-b border-secondary py-4"
                style={{ ...cols, gridAutoRows: 24, rowGap: 4, minHeight: 64 }}
              >
                <span className="col-start-1 row-start-1 pr-8 text-right text-c2 text-secondary">
                  {t('agenda.allDayRow')}
                </span>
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
                          {moveButton(e)}
                        </li>
                      );
                    })}
                </ul>
              </div>
            )}
            {/* An empty day has no event to focus, so the hours themselves take the keyboard to scroll. */}
            <div
              ref={gridRef}
              tabIndex={events.some((e) => isTimed(e) && visible.some((d) => covers(e, d))) ? undefined : 0}
              className="h-400 overflow-y-auto overscroll-contain outline-none focus-visible:focus-ring-inset"
            >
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
                    <span className="absolute -top-8 w-64 pr-8 text-right whitespace-nowrap text-c2 text-secondary">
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
                              {moveButton(e, { top, left: `${(lane / of) * 100}%` })}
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
                          {moveButton(e)}
                        </li>
                      ))}
                    </AgendaMonthCell>
                  );
                })}
              </div>
            ))}
          </div>
        )}
        {moving && (
          <MoveMenu
            label={t('agenda.move', { title: moving.title })}
            triggerRef={movingRef}
            isOpen={isMenuOpen}
            onOpenChange={setMenuOpen}
            // An event that moved to another day has a new button.
            returnFocusTo={() => (movingId === null ? null : find('data-agenda-move', movingId))}
            keepOpen
            focusFirst
            items={steps}
            onAction={(id) => {
              const next = steps.find((s) => s.id === id)?.next;
              // Not disabled: an item that turns off under the focus would drop it.
              if (!next) return setStatus(t('agenda.shortest'));
              change(next);
              // Follow an event out of the visible days, or its button would be gone for a screen reader.
              const shown = view === 'month' ? weeks.flat() : visible;
              if (!shown.some((d) => covers(next, d))) setDate(toCalendarDate(next.start));
            }}
          />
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
