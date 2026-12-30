/** Moves of an event by a step: from the keyboard, and from the menu for screen readers. */
import type { CalendarDateTime } from '@internationalized/date';
import type { Translate } from '../../locales/types';
import { type AgendaEventData, isTimed } from './agendaModel';

/** Only a timed event can move by minutes; null when it can't. */
export function shiftEvent(e: AgendaEventData, by: { days: number } | { minutes: number }): AgendaEventData | null {
  if ('days' in by) return { ...e, start: e.start.add(by), end: e.end.add(by) };
  if (!isTimed(e)) return null;
  return { ...e, start: (e.start as CalendarDateTime).add(by), end: (e.end as CalendarDateTime).add(by) };
}

/** Moves the end; null when the event would get shorter than one slot. */
export function resizeEvent(e: AgendaEventData, minutes: number, slotMinutes: number): AgendaEventData | null {
  if (!isTimed(e)) return null;
  const end = (e.end as CalendarDateTime).add({ minutes });
  return end.compare((e.start as CalendarDateTime).add({ minutes: slotMinutes })) >= 0 ? { ...e, end } : null;
}

/** The items of the menu, each with the event it leads to; no `next` means it can't be done. */
export function moveActions(
  e: AgendaEventData,
  slot: number,
  t: Translate,
): { id: string; label: string; next: AgendaEventData | null }[] {
  const days = [
    { id: 'day-earlier', label: t('agenda.dayEarlier'), next: shiftEvent(e, { days: -1 }) },
    { id: 'day-later', label: t('agenda.dayLater'), next: shiftEvent(e, { days: 1 }) },
  ];
  if (!isTimed(e)) return days;
  const count = { count: slot };
  return [
    { id: 'earlier', label: t('agenda.earlier', count), next: shiftEvent(e, { minutes: -slot }) },
    { id: 'later', label: t('agenda.later', count), next: shiftEvent(e, { minutes: slot }) },
    ...(slot === 60
      ? []
      : [
          { id: 'hour-earlier', label: t('agenda.hourEarlier'), next: shiftEvent(e, { minutes: -60 }) },
          { id: 'hour-later', label: t('agenda.hourLater'), next: shiftEvent(e, { minutes: 60 }) },
        ]),
    ...days,
    { id: 'shorter', label: t('agenda.shorter', count), next: resizeEvent(e, -slot, slot) },
    { id: 'longer', label: t('agenda.longer', count), next: resizeEvent(e, slot, slot) },
  ];
}
