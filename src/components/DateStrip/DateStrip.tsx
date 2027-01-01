import { useContext, useEffect, useId, useRef } from 'react';
import {
  Calendar,
  CalendarCell,
  CalendarGrid,
  CalendarStateContext,
  Heading,
  I18nProvider,
  composeRenderProps,
  useLocale,
  type CalendarProps,
  type DateValue,
} from 'react-aria-components';
import {
  DateFormatter,
  getLocalTimeZone,
  isSameDay,
  isSameMonth,
  today as getToday,
  type CalendarDate,
} from '@internationalized/date';
import { CaretLeft, CaretRight } from 'lucevias';
import { IconButton } from '../IconButton/IconButton';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';
import { plainSpaces } from '../../utils/plainSpaces';
import { SlidingMark } from '../../utils/SlidingMark';
import { useDayPages } from './useDayPages';

interface Extras {
  /** Days in a row, up to 7. By default whole weeks; with a number the row starts from `minValue` or has the selected day in the middle. */
  days?: number;
  /** A word or two under the number of a day: a price, a sum, “Free”. Screen readers read it after the date. */
  getDayDetail?: (date: CalendarDate) => string | undefined;
  /** Day that gets the "today" marker. Default: the real current day. Pin it in tests and stories. */
  today?: CalendarDate;
}

export type DateStripProps<T extends DateValue = DateValue> = Omit<
  CalendarProps<T>,
  'visibleDuration' | 'children' | 'pageBehavior' | 'selectionAlignment' | 'selectionMode' | 'weeksInMonth'
> &
  Extras;

interface DayProps extends Pick<Extras, 'getDayDetail'> {
  date: CalendarDate;
  number: string;
  isToday: boolean;
  isSelected: boolean;
  isOff: boolean;
  detailId?: string;
  /** A copy on a neighbouring page: its mark doesn't slide. */
  isCopy?: boolean;
}

const pill =
  'group/day relative mx-auto flex min-h-64 w-[calc(100%-4px)] max-w-48 cursor-default flex-col items-center justify-center rounded-full py-10';

/** What is inside the pill of a day. */
function Day({ date, number, getDayDetail, isToday, isSelected, isOff, detailId, isCopy }: DayProps) {
  const { timeZone, value, visibleRange } = useContext(CalendarStateContext)!;
  // React Aria doesn't count a disabled day as selected, but a disabled strip still has to show its value.
  const isChosen = !!value && isSameDay(date, value as CalendarDate);
  const { locale } = useLocale();
  const detail = getDayDetail?.(date);
  // Named by the page: the mark slides between the days on the screen. To a day of another page it goes with that page.
  const mark = 'absolute inset-0 -z-1 rounded-[inherit] bg-accent forced-mark';
  const quiet = isOff ? 'text-disabled' : isSelected ? 'text-on-color' : 'text-secondary';
  const fade = 'transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none';
  const line = 'max-w-full overflow-clip whitespace-nowrap text-c2 font-normal';
  return (
    <>
      {isSelected &&
        (isCopy ? (
          <span className={mark} />
        ) : (
          <SlidingMark within="[role=grid]" name={visibleRange.start.toString()} className={mark} />
        ))}
      {isOff && isChosen && <span className="absolute inset-0 -z-1 rounded-[inherit] bg-state-disabled" />}
      {isToday && !isSelected && !isOff && <span className="absolute inset-0 rounded-[inherit] border border-accent" />}
      <span className={cx(line, fade, quiet)}>
        {new DateFormatter(locale, { weekday: 'short', timeZone }).format(date.toDate(timeZone))}
      </span>
      <span
        className={cx(
          'text-p1 font-medium tabular-nums',
          fade,
          isOff ? 'text-disabled' : isSelected ? 'text-on-color' : isToday ? 'text-accent' : 'text-primary',
        )}
      >
        {number}
      </span>
      {getDayDetail && (
        // An empty line keeps the numbers of all days on one height.
        <span id={detail ? detailId : undefined} className={cx(line, 'text-ellipsis', fade, quiet)}>
          {detail || '\u00a0'}
        </span>
      )}
    </>
  );
}

function Strip({ today, getDayDetail }: Required<Pick<Extras, 'today'>> & Extras) {
  const t = useMessages();
  const state = useContext(CalendarStateContext)!;
  const id = useId();
  const { locale } = useLocale();
  const { start, end } = state.visibleRange;
  const { timeZone } = state;
  const calendar = start.calendar.identifier;
  const oneMonth = isSameMonth(start, end);
  const title = new DateFormatter(locale, { month: oneMonth ? 'long' : 'short', year: 'numeric', calendar, timeZone });
  const number = new DateFormatter(locale, { day: 'numeric', calendar, timeZone });
  const pages = useDayPages(state);

  // The app can change the day from outside, with a "Today" button: the strip goes to it.
  const value = state.value as CalendarDate | null;
  const last = useRef(value);
  useEffect(() => {
    const isNew = value && !(last.current && isSameDay(value, last.current));
    last.current = value;
    if (isNew && (value.compare(start) < 0 || value.compare(end) > 0)) state.setFocusedDate(value);
  });

  const size = state.visibleDuration.days ?? 7;
  const row = (from: CalendarDate) => Array.from({ length: size }, (_, i) => from.add({ days: i }));
  const label = (date: CalendarDate) =>
    number.formatToParts(date.toDate(timeZone)).find((part) => part.type === 'day')?.value ?? '';

  const copy = (from: CalendarDate | undefined) =>
    from && (
      <div inert aria-hidden className="w-full shrink-0 snap-start snap-always p-4">
        <div className="isolate flex">
          {row(from).map((date) => (
            <div key={date.toString()} className="min-w-0 flex-1">
              <div className={pill}>
                <Day
                  isCopy
                  date={date}
                  number={label(date)}
                  getDayDetail={getDayDetail}
                  isToday={isSameDay(date, today)}
                  isSelected={state.isSelected(date)}
                  isOff={state.isInvalid(date) || state.isCellUnavailable(date)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );

  return (
    <>
      <div className="flex min-h-32 items-center gap-4 ps-8">
        <Heading className="min-w-0 flex-1 text-p1 font-medium">
          {plainSpaces(title.formatRange(start.toDate(timeZone), end.toDate(timeZone)))}
        </Heading>
        <IconButton
          slot="previous"
          variant="ghost"
          size="sm"
          aria-label={t('dateStrip.previous')}
          icon={<CaretLeft aria-hidden />}
        />
        <IconButton
          slot="next"
          variant="ghost"
          size="sm"
          aria-label={t('dateStrip.next')}
          icon={<CaretRight aria-hidden />}
        />
      </div>
      {/* The padding of a page leaves room for the focus ring, which a scroller would cut. */}
      <div
        ref={pages.ref}
        className="-my-4 flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {copy(pages.previous)}
        <div key="shown" className="w-full shrink-0 snap-start snap-always p-4">
          <CalendarGrid className="isolate w-full table-fixed border-collapse">
            <tbody>
              <tr>
                {row(start).map((date, i) => (
                  <CalendarCell
                    // By place, not by date: the focus stays in the row when the page changes.
                    key={i}
                    date={date}
                    // React Aria keeps only its own descriptions.
                    render={(cell) => (
                      <div
                        {...cell}
                        aria-describedby={
                          cx(cell['aria-describedby'], getDayDetail?.(date) && `${id}-${i}`) || undefined
                        }
                      />
                    )}
                    className={({ isSelected, isDisabled, isUnavailable }) =>
                      cx(
                        pill,
                        'outline-none transition-[background-color,scale] duration-(--duration-fast) ease-standard motion-reduce:transition-none press-scale data-focus-visible:focus-ring',
                        !isSelected && !isDisabled && !isUnavailable && 'data-hovered:bg-state-hover',
                      )
                    }
                  >
                    {({ isSelected, isDisabled, isUnavailable }) => (
                      <Day
                        date={date}
                        number={label(date)}
                        getDayDetail={getDayDetail}
                        detailId={`${id}-${i}`}
                        isToday={isSameDay(date, today)}
                        isSelected={isSelected}
                        isOff={isDisabled || isUnavailable}
                      />
                    )}
                  </CalendarCell>
                ))}
              </tr>
            </tbody>
          </CalendarGrid>
        </div>
        {copy(pages.next)}
      </div>
    </>
  );
}

/** The month and a few days in a row. Pick one, or swipe to the days before and after. */
export function DateStrip<T extends DateValue = DateValue>({
  days,
  getDayDetail,
  today = getToday(getLocalTimeZone()),
  firstDayOfWeek,
  className,
  ...props
}: DateStripProps<T>) {
  const { locale } = useLocale();
  // React Aria lines weeks up by the locale only, so the first day goes into the locale.
  const withFirstDay = firstDayOfWeek ? `${locale}${locale.includes('-u-') ? '' : '-u'}-fw-${firstDayOfWeek}` : locale;
  return (
    <I18nProvider locale={withFirstDay}>
      <Calendar<T>
        {...props}
        visibleDuration={days ? { days: Math.min(Math.max(Math.round(days), 1), 7) } : { weeks: 1 }}
        className={composeRenderProps(className, (cn) => cx('flex w-full min-w-0 flex-col gap-12 text-primary', cn))}
      >
        <Strip today={today} getDayDetail={getDayDetail} />
      </Calendar>
    </I18nProvider>
  );
}
