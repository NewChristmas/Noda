import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  Button as AriaButton,
  DatePicker as AriaDatePicker,
  DateRangePicker as AriaDateRangePicker,
  DatePickerStateContext,
  DateRangePickerStateContext,
  DialogContext,
  PopoverContext,
  CalendarContext,
  Dialog,
  RangeCalendarContext,
  type DatePickerProps as AriaDatePickerProps,
  type DateRangePickerProps as AriaDateRangePickerProps,
  type DateValue,
  type RangeValue,
} from 'react-aria-components';
import type { CalendarDate } from '@internationalized/date';
import { CalendarBlank } from 'lucevias';
import { Button } from '../Button/Button';
import { Calendar, RangeCalendar } from '../Calendar/Calendar';
import { DateFieldBody, DateSegments, segmentRadius, type DateFieldChromeProps } from '../DateField/DateField';
import { fieldButton } from '../Input/Input';
import { useMessages } from '../LocaleProvider/useMessages';
import { PopoverSurface } from '../Popover/Popover';
import { useIsDesktop } from '../ResponsiveDialog/ResponsiveDialog';
import { Sheet } from '../Sheet/Sheet';

interface Extras {
  /** Day that gets the "today" marker in the calendar. Default: the real current day. Pin it in tests and stories. */
  today?: CalendarDate;
}
export interface DatePickerProps<T extends DateValue = DateValue>
  extends Omit<AriaDatePickerProps<T>, 'children' | 'className'>,
    Omit<DateFieldChromeProps, 'endContent'>,
    Extras {}
export interface DateRangePickerProps<T extends DateValue = DateValue>
  extends Omit<AriaDateRangePickerProps<T>, 'children' | 'className' | 'shouldCloseOnSelect'>,
    Omit<DateFieldChromeProps, 'endContent'>,
    Extras {}

const popover = 'rounded-(--shape-date-picker-popover)! overflow-hidden';

// Phones get the calendar in a bottom sheet; desktops and tablets keep the popover (see useIsDesktop).
const useMobile = () => !useIsDesktop();

/** The popover body. A plain dialog element does not grab focus on mount; React Aria's Dialog does. */
const KeyboardOpen = createContext(true);
function Content({
  children,
  close,
  field,
}: {
  children: ReactNode;
  close: () => void;
  field: RefObject<Element | null>;
}) {
  const [byKeyboard] = useState(openedByKeyboard);
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(close);
  closeRef.current = close;
  const dialogProps = useContext(DialogContext) as { id?: string; 'aria-labelledby'?: string } | null;
  // Non-modal popover (the field must stay focusable), so it no longer dismisses itself: outside presses, focus leaving and Esc in the field close it here.
  useEffect(() => {
    openedByKeyboard = true; // the next open that skips the trigger (Alt+ArrowDown) is a keyboard one
    const group = field.current;
    const pop = ref.current?.closest('[data-trigger]');
    if (!byKeyboard && !document.activeElement?.matches('[role=spinbutton]'))
      group?.querySelector<HTMLElement>('[role=spinbutton]')?.focus({ preventScroll: true });
    const outside = (e: Event) => !group?.contains(e.target as Node) && !pop?.contains(e.target as Node);
    const down = (e: PointerEvent) => {
      if (outside(e)) closeRef.current();
    };
    const focus = (e: FocusEvent) => {
      if (outside(e)) closeRef.current();
    };
    // Capture + stop so an enclosing modal does not also take the Esc. Inside the popover React Aria handles Esc itself.
    const key = (e: KeyboardEvent) => {
      if (!group?.contains(e.target as Node)) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
      } else if (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        e.stopPropagation();
        pop?.querySelector<HTMLElement>('[role=grid] [tabindex="0"]')?.focus();
      }
    };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('focusin', focus);
    document.addEventListener('keydown', key, true);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('focusin', focus);
      document.removeEventListener('keydown', key, true);
    };
  }, [byKeyboard, field]);
  return (
    <KeyboardOpen.Provider value={byKeyboard}>
      {byKeyboard ? (
        <Dialog ref={ref} className="outline-none">
          {children}
        </Dialog>
      ) : (
        <div ref={ref} role="dialog" {...dialogProps} className="outline-none">
          {children}
        </div>
      )}
    </KeyboardOpen.Provider>
  );
}

function SingleCalendar({ today }: { today?: CalendarDate }) {
  const ctx = useContext(CalendarContext) as object | null;
  return (
    <CalendarContext.Provider value={{ ...ctx, autoFocus: useContext(KeyboardOpen) }}>
      <Calendar today={today} />
    </CalendarContext.Provider>
  );
}

function PeriodCalendar(props: React.ComponentProps<typeof RangeCalendar>) {
  const t = useMessages();
  return <RangeCalendar {...props} autoFocus={useContext(KeyboardOpen)} aria-label={t('datePicker.period')} />;
}

/** Popover on desktop, bottom Sheet on mobile. `footer` stays outside the scrolling body. */
function Overlay({
  state,
  children,
  footer,
}: {
  state: { isOpen: boolean; setOpen: (o: boolean) => void };
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { triggerRef } = useContext(PopoverContext) as { triggerRef: RefObject<Element | null> };
  if (useMobile()) {
    return (
      <Sheet variant="inset" isOpen={state.isOpen} onOpenChange={state.setOpen}>
        <Sheet.Body className="flex justify-center px-0 pb-0">{children}</Sheet.Body>
        {footer}
      </Sheet>
    );
  }
  return (
    <PopoverSurface placement="bottom start" showArrow={false} offset={8} isNonModal className={popover}>
      <Content close={() => state.setOpen(false)} field={triggerRef}>
        {children}
        {footer}
      </Content>
    </PopoverSurface>
  );
}

// Pointer open keeps focus on the field (React Aria would move it into the calendar); keyboard and screen-reader opens still move it in.
let openedByKeyboard = false;

function Trigger() {
  const t = useMessages();
  const single = useContext(DatePickerStateContext);
  const range = useContext(DateRangePickerStateContext);
  const state = single ?? range;
  const wasOpen = useRef(false);
  return (
    <AriaButton
      aria-label={t('datePicker.chooseDate')}
      onPressStart={(e) => {
        openedByKeyboard = e.pointerType === 'keyboard' || e.pointerType === 'virtual';
        wasOpen.current = !!state?.isOpen;
      }}
      // React Aria's own onPress only opens; pressing the trigger of an open picker closes it.
      onPress={() => {
        if (wasOpen.current) state?.setOpen(false);
      }}
      className={`${fieldButton} data-disabled:cursor-not-allowed`}
    >
      <CalendarBlank aria-hidden />
    </AriaButton>
  );
}
const trigger = <Trigger />;
// A read-only picker has no trigger; this also stops Alt+ArrowDown from opening the calendar.
const closed = { isOpen: false };

/** Figma Date Picker "Type = single": Date Field with a calendar in a popover. Picking a day fills the field and closes. */
export function DatePicker<T extends DateValue>({
  label,
  labelInfo,
  description,
  errorMessage,
  isSuccess,
  successMessage,
  isOptional,
  variant,
  size,
  className,
  today,
  ...props
}: DatePickerProps<T>) {
  return (
    <AriaDatePicker
      shouldForceLeadingZeros
      {...props}
      {...(props.isReadOnly && closed)}
      data-success={isSuccess || undefined}
      className={`group flex flex-col gap-8 ${className ?? ''}`}
    >
      {({ isInvalid, isDisabled, state }) => (
        <>
          <DateFieldBody
            {...{ label, labelInfo, description, errorMessage, isSuccess, successMessage, isOptional, variant, size }}
            endContent={props.isReadOnly ? null : trigger}
            fieldRadius="rounded-[calc(var(--shape-date-field-field)*var(--field-scale,1))]"
            isRequired={props.isRequired}
            isInvalid={isInvalid}
            isDisabled={isDisabled}
          >
            <DateSegments radius={segmentRadius.date} />
          </DateFieldBody>
          <Overlay state={state}>
            <SingleCalendar today={today} />
          </Overlay>
        </>
      )}
    </AriaDatePicker>
  );
}

// The calendar edits a draft; Apply commits it to the field, Cancel and Esc drop it.
function RangeBody({
  today,
  state: overlay,
  ...limits
}: Extras & { state: { isOpen: boolean; setOpen: (o: boolean) => void } } & Pick<
    AriaDateRangePickerProps<DateValue>,
    'minValue' | 'maxValue' | 'isDateUnavailable' | 'firstDayOfWeek'
  >) {
  const t = useMessages();
  const state = useContext(DateRangePickerStateContext)!;
  const [draft, setDraft] = useState(state.value as RangeValue<DateValue> | null);
  // This stays mounted (the sheet / popover only portal the content), so restart the draft on every open.
  const [wasOpen, setWasOpen] = useState(overlay.isOpen);
  if (wasOpen !== overlay.isOpen) {
    setWasOpen(overlay.isOpen);
    if (overlay.isOpen) setDraft(state.value as RangeValue<DateValue> | null);
  }
  return (
    <Overlay
      state={overlay}
      footer={
        <div className="flex justify-end gap-8 border-t border-secondary p-12">
          <Button variant="ghost" size="sm" onPress={() => state.setOpen(false)}>
            {t('common.cancel')}
          </Button>
          <Button
            size="sm"
            isDisabled={!draft}
            onPress={() => {
              state.setValue(draft);
              state.setOpen(false);
            }}
          >
            {t('common.apply')}
          </Button>
        </div>
      }
    >
      <RangeCalendarContext.Provider value={null}>
        <PeriodCalendar
          {...limits}
          today={today}
          value={draft}
          onChange={(v) => setDraft(v as RangeValue<DateValue>)}
        />
      </RangeCalendarContext.Provider>
    </Overlay>
  );
}

/** Figma Date Picker "Type = range": Date Range Field with a range calendar and a Cancel / Apply footer. */
export function DateRangePicker<T extends DateValue>({
  label,
  labelInfo,
  description,
  errorMessage,
  isSuccess,
  successMessage,
  isOptional,
  variant,
  size,
  className,
  today,
  ...props
}: DateRangePickerProps<T>) {
  return (
    <AriaDateRangePicker
      shouldForceLeadingZeros
      {...props}
      {...(props.isReadOnly && closed)}
      shouldCloseOnSelect={false}
      data-success={isSuccess || undefined}
      className={`group flex flex-col gap-8 ${className ?? ''}`}
    >
      {({ isInvalid, isDisabled, state }) => (
        <>
          <DateFieldBody
            {...{ label, labelInfo, description, errorMessage, isSuccess, successMessage, isOptional, variant, size }}
            endContent={props.isReadOnly ? null : trigger}
            fieldRadius="rounded-[calc(var(--shape-date-range-field-field)*var(--field-scale,1))]"
            isRequired={props.isRequired}
            isInvalid={isInvalid}
            isDisabled={isDisabled}
          >
            <DateSegments slot="start" radius={segmentRadius.start} />
            <span aria-hidden className="px-4">
              –
            </span>
            <DateSegments slot="end" radius={segmentRadius.end} />
          </DateFieldBody>
          <RangeBody
            state={state}
            today={today}
            minValue={props.minValue}
            maxValue={props.maxValue}
            isDateUnavailable={props.isDateUnavailable}
            firstDayOfWeek={props.firstDayOfWeek}
          />
        </>
      )}
    </AriaDateRangePicker>
  );
}
