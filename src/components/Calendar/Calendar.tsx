import { useContext } from 'react';
import {
  Calendar as AriaCalendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  Heading,
  HeadingContext,
  RangeCalendar as AriaRangeCalendar,
  composeRenderProps,
  type CalendarProps as AriaCalendarProps,
  type DateValue,
  type RangeCalendarProps as AriaRangeCalendarProps,
} from 'react-aria-components';
import { getLocalTimeZone, today as getToday, type CalendarDate } from '@internationalized/date';
import { CaretLeft, CaretRight } from 'lucevias';
import { IconButton } from '../IconButton/IconButton';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';
import { plainSpaces } from '../../utils/plainSpaces';

interface Extras {
  /** Day that gets the "today" marker. Default: the real current day. Pin it in tests and stories. */
  today?: CalendarDate;
  /** Visible months side by side (Figma: show two months for ranges on desktop). */
  numberOfMonths?: number;
}
/** Figma Calendar "Selection = single". `focusedValue` is the Figma "Month" property. */
export type CalendarProps<T extends DateValue = DateValue> = Omit<
  AriaCalendarProps<T>,
  'visibleDuration' | 'children'
> &
  Extras;
/** Figma Calendar "Selection = range". */
export type RangeCalendarProps<T extends DateValue = DateValue> = Omit<
  AriaRangeCalendarProps<T>,
  'visibleDuration' | 'children'
> &
  Extras;

const root = 'flex w-fit max-w-full flex-col gap-8 p-12 text-primary';

function Body({ range, today, numberOfMonths = 1 }: Extras & { range: boolean }) {
  const t = useMessages();
  const heading = useContext(HeadingContext);
  const title = heading && 'children' in heading ? heading.children : undefined;
  const multi = numberOfMonths > 1;
  return (
    <>
      <div className="flex min-h-32 items-center gap-8">
        <IconButton
          slot="previous"
          variant="ghost"
          size="sm"
          aria-label={t('calendar.previousMonth')}
          icon={<CaretLeft aria-hidden />}
        />
        <Heading className="flex-1 text-center text-p1 font-medium">
          {typeof title === 'string' ? plainSpaces(title) : title}
        </Heading>
        <IconButton
          slot="next"
          variant="ghost"
          size="sm"
          aria-label={t('calendar.nextMonth')}
          icon={<CaretRight aria-hidden />}
        />
      </div>
      <div className="flex flex-wrap items-start gap-16">
        {Array.from({ length: numberOfMonths }, (_, i) => (
          // The width is on a box around the table: Safari ignores `max-width` on a table.
          <div key={i} className="w-280 max-w-full">
            <CalendarGrid offset={{ months: i }} weekdayStyle="short" className="w-full table-fixed border-collapse">
              <CalendarGridHeader>
                {(day) => (
                  <CalendarHeaderCell className="h-32 p-0 text-center text-c2 font-normal text-secondary">
                    {day.slice(0, 2)}
                  </CalendarHeaderCell>
                )}
              </CalendarGridHeader>
              <CalendarGridBody>
                {(date) => (
                  <CalendarCell
                    date={date}
                    className={({ isSelected, isSelectionStart, isSelectionEnd }) =>
                      cx(
                        'group/cell relative flex h-40 cursor-default items-center justify-center outline-none',
                        multi ? 'data-outside-month:invisible' : '',
                        range && isSelected
                          ? "before:absolute before:inset-y-2 before:bg-accent-muted before:forced-colors:border-y before:content-[''] " +
                              (isSelectionStart && isSelectionEnd
                                ? 'before:hidden'
                                : isSelectionStart
                                  ? 'before:inset-x-0 before:left-1/2'
                                  : isSelectionEnd
                                    ? 'before:inset-x-0 before:right-1/2'
                                    : 'before:inset-x-0')
                          : '',
                      )
                    }
                  >
                    {({ formattedDate, date: d, isSelected, isSelectionStart, isSelectionEnd }) => {
                      const filled = isSelected && (!range || isSelectionStart || isSelectionEnd);
                      const isToday = !!today && d.compare(today) === 0;
                      return (
                        <span
                          className={cx(
                            'relative flex size-36 items-center justify-center rounded-full text-p2',
                            'transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none',
                            'group-data-outside-month/cell:text-tertiary group-data-disabled/cell:not-group-data-outside-month/cell:text-disabled group-data-unavailable/cell:text-disabled',
                            'group-data-focus-visible/cell:focus-ring',
                            filled
                              ? 'bg-accent font-medium text-on-color'
                              : cx(
                                  'group-data-hovered/cell:not-group-data-disabled/cell:bg-state-hover group-data-focused/cell:bg-primary',
                                  isToday && !isSelected ? 'border border-accent font-medium text-accent' : '',
                                ),
                          )}
                        >
                          {formattedDate}
                        </span>
                      );
                    }}
                  </CalendarCell>
                )}
              </CalendarGridBody>
            </CalendarGrid>
          </div>
        ))}
      </div>
    </>
  );
}

/** Month grid that selects one date. Drop it straight into a Popover. */
export function Calendar<T extends DateValue = DateValue>({
  today = getToday(getLocalTimeZone()),
  numberOfMonths = 1,
  className,
  ...props
}: CalendarProps<T>) {
  return (
    <AriaCalendar<T>
      {...props}
      visibleDuration={{ months: numberOfMonths }}
      className={composeRenderProps(className, (cn) => `${root} ${cn}`)}
    >
      <Body range={false} today={today} numberOfMonths={numberOfMonths} />
    </AriaCalendar>
  );
}

/** Month grid that selects a date range. Drop it straight into a Popover. */
export function RangeCalendar<T extends DateValue = DateValue>({
  today = getToday(getLocalTimeZone()),
  numberOfMonths = 1,
  className,
  ...props
}: RangeCalendarProps<T>) {
  return (
    <AriaRangeCalendar<T>
      {...props}
      visibleDuration={{ months: numberOfMonths }}
      className={composeRenderProps(className, (cn) => `${root} ${cn}`)}
    >
      <Body range today={today} numberOfMonths={numberOfMonths} />
    </AriaRangeCalendar>
  );
}
