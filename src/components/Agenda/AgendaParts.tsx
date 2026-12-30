/** Building blocks of the Agenda: events, day and month cells, the header and the current-time line. */
import type { ReactNode } from 'react';
import { Button as AriaButton, Heading, ToggleButton, useLocale } from 'react-aria-components';
import { type CalendarDate, DateFormatter } from '@internationalized/date';
import { CaretLeft, CaretRight, Plus } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { SegmentedControl, SegmentedControlItem } from '../SegmentedControl/SegmentedControl';
import { cx } from '../../utils/cx';

import { type AgendaEventData, hues, isTimed, label, useTime } from './agendaModel';
import type { AgendaView } from './Agenda';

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
  const t = useMessages();
  const hm = useTime();
  return (
    <ToggleButton
      data-agenda-event={event.id}
      aria-label={label(event, hm, t)}
      isSelected={isSelected}
      onChange={onChange}
      style={style}
      data-short={short || undefined}
      className={cx(
        'group/ev absolute flex forced-edge overflow-hidden rounded-(--shape-agenda-event-container) px-8 text-left outline-none data-focus-visible:focus-ring',
        short ? 'items-center gap-4 py-2' : 'flex-col gap-2 py-4',
        status === 'confirmed'
          ? `border-l-3 ${h.fill}`
          : status === 'unconfirmed'
            ? `border border-dashed bg-primary ${h.dash}`
            : 'border border-primary bg-primary',
        isPast ? 'opacity-75' : '',
        editable ? 'cursor-grab' : '',
        // While its copy is carried, the event leaves a dashed outline where it was.
        isDragging ? `!border !border-dashed !bg-transparent ${h.dash.split(' ')[0]} [&>span]:invisible` : '',
      )}
    >
      <span
        className={`truncate text-p3 font-medium ${status === 'declined' ? 'text-secondary line-through' : `${h.title} group-data-selected/ev:text-on-color`}`}
      >
        {event.title}
      </span>
      <span
        className={`truncate text-c2 ${status === 'declined' ? 'text-secondary' : `${h.time} group-data-selected/ev:text-on-color`}`}
      >
        {short ? hm(event.start) : `${hm(event.start)} – ${hm(event.end)}`}
      </span>
      {editable && <span aria-hidden data-agenda-resize className="absolute inset-x-0 bottom-0 h-8 cursor-ns-resize" />}
    </ToggleButton>
  );
}

/**
 * Opens the menu that moves an event without dragging. Only for screen readers: the keyboard has Alt + arrows, so it is not a
 * tab stop. `style` puts it where the event is, or the grid would scroll to its first hour.
 */
export function AgendaMoveButton({
  event,
  onPress,
  style,
}: {
  event: AgendaEventData;
  onPress: () => void;
  style?: React.CSSProperties;
}) {
  const t = useMessages();
  return (
    <AriaButton
      data-agenda-move={event.id}
      aria-label={t('agenda.move', { title: event.title })}
      aria-haspopup="menu"
      excludeFromTabOrder
      onPress={onPress}
      style={style}
      className="sr-only"
    />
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
  const t = useMessages();
  const hm = useTime();
  return (
    <ToggleButton
      data-agenda-event={event.id}
      aria-label={label(event, hm, t)}
      isSelected={isSelected}
      onChange={onChange}
      style={style}
      className={cx(
        'group/ev flex h-24 forced-edge min-w-0 items-center rounded-(--shape-agenda-all-day-event-container) px-8 text-left outline-none data-focus-visible:focus-ring',
        status === 'confirmed'
          ? h.allDay
          : status === 'unconfirmed'
            ? `border border-dashed bg-primary ${h.dash}`
            : 'border border-primary bg-primary',
        className,
      )}
    >
      <span
        className={`truncate text-p3 font-medium ${status === 'declined' ? 'text-secondary line-through' : `${h.title} group-data-selected/ev:text-on-color`}`}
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
  const t = useMessages();
  const hm = useTime();
  return (
    <ToggleButton
      data-agenda-event={event.id}
      aria-label={label(event, hm, t)}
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
    <div aria-hidden className="pointer-events-none absolute inset-x-0 z-3 flex h-20 items-center" style={style}>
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
  const t = useMessages();
  return (
    <div
      role="gridcell"
      className={`flex min-h-96 min-w-0 flex-col gap-2 border-r border-b border-secondary p-4 ${weekend ? 'bg-secondary' : 'bg-primary'}`}
    >
      <span
        aria-current={isToday ? 'date' : undefined}
        className={`flex size-24 items-center justify-center self-start rounded-full text-c1 ${isToday ? 'bg-accent text-on-color' : isOutside ? 'text-secondary' : 'text-primary'}`}
      >
        {date.day}
      </span>
      <ul className="flex flex-col gap-2">{children}</ul>
      {hidden !== undefined && hidden > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onPress={onMore}
          className="h-16 self-start px-4 [--hit-y:24px] text-c2 font-normal text-secondary"
        >
          {t('common.moreCount', { count: hidden })}
        </Button>
      )}
    </div>
  );
}

/** Figma "Agenda Header": heading, view selector, previous / next and Today. */
const previousLabels = {
  day: 'agenda.previousDay',
  week: 'agenda.previousWeek',
  month: 'agenda.previousMonth',
} as const;
const nextLabels = { day: 'agenda.nextDay', week: 'agenda.nextWeek', month: 'agenda.nextMonth' } as const;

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
  const t = useMessages();
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-8 px-12 py-8">
      <Heading level={2} aria-live="polite" className="font-heading text-h4 text-primary">
        {heading}
      </Heading>
      <div className="flex flex-wrap items-center gap-8">
        <div className="w-240">
          <SegmentedControl
            size="sm"
            aria-label={t('agenda.view')}
            selectedKey={view}
            onSelectionChange={(k) => onViewChange(k as AgendaView)}
          >
            <SegmentedControlItem value="day">{t('agenda.day')}</SegmentedControlItem>
            <SegmentedControlItem value="week">{t('agenda.week')}</SegmentedControlItem>
            <SegmentedControlItem value="month">{t('agenda.month')}</SegmentedControlItem>
          </SegmentedControl>
        </div>
        <div className="flex items-center gap-4">
          <IconButton
            variant="ghost"
            size="sm"
            aria-label={t(previousLabels[view])}
            icon={<CaretLeft aria-hidden />}
            onPress={onPrevious}
          />
          <IconButton
            variant="ghost"
            size="sm"
            aria-label={t(nextLabels[view])}
            icon={<CaretRight aria-hidden />}
            onPress={onNext}
          />
          <Button variant="secondary" size="sm" onPress={onToday}>
            {t('agenda.today')}
          </Button>
          {onAdd && (
            <IconButton
              variant="primary"
              size="sm"
              aria-label={t('agenda.newEvent')}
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
