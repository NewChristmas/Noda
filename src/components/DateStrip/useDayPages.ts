import { useEffect, useLayoutEffect, useRef, useState, type ContextType, type RefObject } from 'react';
import type { CalendarStateContext, DateValue } from 'react-aria-components';
import { maxDate, minDate, toCalendar, toCalendarDate, type CalendarDate } from '@internationalized/date';
import { SLIDE } from '../../utils/SlidingMark';

type CalendarState = NonNullable<ContextType<typeof CalendarStateContext>>;

/** The day as the strip counts it: without the time, in the calendar of the locale. */
const sameKind = (date: DateValue, as: CalendarDate) => toCalendar(toCalendarDate(date), as.calendar);

export interface DayPages {
  ref: RefObject<HTMLDivElement | null>;
  /** First days of the neighbouring pages. Undefined when there is nothing to scroll to. */
  previous?: CalendarDate;
  next?: CalendarDate;
}

/**
 * The days on the screen stand in a native scroller between copies of the previous and the next page, so a finger or a
 * trackpad pulls them with the browser's own physics. When the scroll settles on a copy, the calendar goes to that page
 * and the scroller jumps back to the middle, which looks the same. The arrows and the keyboard change the page first,
 * and the new one slides in.
 */
export function useDayPages(state: CalendarState): DayPages {
  const ref = useRef<HTMLDivElement>(null);
  const { start } = state.visibleRange;
  const { days } = state.visibleDuration;
  const size = days ?? 7;
  // The server sends one page: without a script nothing would scroll to the middle one.
  const [isReady, setReady] = useState(false);
  useLayoutEffect(() => setReady(true), []);

  // The first and the last page of a limited strip are full, so they can repeat some days. Whole weeks never shift.
  const back = start.subtract({ days: size });
  const forward = start.add({ days: size });
  const min = days ? state.minValue : undefined;
  const max = days ? state.maxValue : undefined;
  const canScroll = isReady && !state.isDisabled;
  const previous =
    canScroll && !state.isPreviousVisibleRangeInvalid()
      ? ((min && maxDate(back, sameKind(min, start))) ?? back)
      : undefined;
  const next =
    canScroll && !state.isNextVisibleRangeInvalid()
      ? ((max && minDate(forward, sameKind(max, start).subtract({ days: size - 1 }))) ?? forward)
      : undefined;
  const middle = previous ? 1 : 0;

  const shown = useRef(start);
  const scrolled = useRef(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.scrollLeft = middle * el.clientWidth;
    const direction = Math.sign(start.compare(shown.current));
    shown.current = start;
    const byFinger = scrolled.current;
    scrolled.current = false;
    if (!direction || byFinger || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // The content of the pages moves, not the pages: the scroller snaps to those.
    for (const page of el.children)
      page.firstElementChild?.animate([{ translate: `${direction * el.clientWidth}px 0` }, { translate: '0 0' }], {
        duration: 350,
        easing: CSS.supports('transition-timing-function', SLIDE) ? SLIDE : 'ease-out',
      });
  }, [start, middle]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const resize = new ResizeObserver(() => {
      el.scrollLeft = middle * el.clientWidth;
    });
    resize.observe(el);
    return () => resize.disconnect();
  }, [middle]);

  const settle = useRef(() => {});
  useLayoutEffect(() => {
    settle.current = () => {
      const el = ref.current;
      if (!el?.clientWidth) return;
      const page = el.scrollLeft / el.clientWidth;
      // Between two pages the browser is still on its way.
      if (Math.abs(page - Math.round(page)) > 0.02) return;
      const by = Math.round(page) - middle;
      if (!by) return;
      scrolled.current = true;
      if (by < 0) state.focusPreviousPage();
      else state.focusNextPage();
    };
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onSettle = () => settle.current();
    if ('onscrollend' in window) {
      el.addEventListener('scrollend', onSettle);
      return () => el.removeEventListener('scrollend', onSettle);
    }
    // Safari before 26.2 has no `scrollend`.
    let timer = 0;
    const onScroll = () => {
      clearTimeout(timer);
      timer = window.setTimeout(onSettle, 120);
    };
    const target = el as HTMLElement;
    target.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      target.removeEventListener('scroll', onScroll);
    };
  }, []);

  return { ref, previous, next };
}
