import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import {
  Button as AriaButton,
  Dialog,
  DialogTrigger,
  ListBox,
  ListBoxItem,
  TimeField as AriaTimeField,
  type Key,
  type Selection,
} from 'react-aria-components';
import { Time } from '@internationalized/date';
import { Clock } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { DateFieldBody, DateSegments, segmentRadius } from '../DateField/DateField';
import { fieldButton } from '../Input/Input';
import { PopoverSurface } from '../Popover/Popover';
import type { TimeFieldProps } from '../TimeField/TimeField';

export interface TimePickerProps
  extends Omit<TimeFieldProps<Time>, 'value' | 'defaultValue' | 'onChange' | 'endContent' | 'hourCycle'> {
  value?: Time | null;
  defaultValue?: Time | null;
  onChange?: (value: Time | null) => void;
  /** Figma "Open". */
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  /** Figma "Time Option" → `minuteStep`: the gap between minute options (5, 15, 30 ...). */
  minuteStep?: number;
  /** Hours / minutes shown but not selectable. */
  disabledHours?: number[];
  disabledMinutes?: number[];
}

const pad = (n: number) => String(n).padStart(2, '0');
// Both columns share one height: 278 px, or the minutes list when it is shorter, but at least four rows, so the hours stay easy to scroll (32 px rows, 2 px gaps, 8 px padding), so the popover has no empty space.
const listHeight = (n: number) => n * 34 + 6;
const option =
  'flex h-32 shrink-0 cursor-default items-center justify-center rounded-(--shape-time-option-container) text-p2 text-primary outline-none ' +
  'data-hovered:state-hover data-focus-visible:focus-ring data-selected:bg-accent data-selected:text-on-color data-disabled:text-disabled';
const column = '-m-4 flex w-64 flex-col gap-2 overflow-auto p-4 outline-none [scrollbar-width:none]';

function Column({
  maxHeight,
  label,
  values,
  selected,
  disabled,
  onPick,
  listRef,
  otherRef,
  side,
  autoFocus,
}: {
  maxHeight: number;
  label: string;
  values: number[];
  selected?: number;
  disabled?: number[];
  onPick: (n: number) => void;
  listRef: RefObject<HTMLDivElement | null>;
  otherRef: RefObject<HTMLDivElement | null>;
  side: 'ArrowLeft' | 'ArrowRight';
  autoFocus?: boolean;
}) {
  // ← → switch column (Figma Accessibility).
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === side) {
      e.preventDefault();
      otherRef.current?.focus();
    }
  };
  // Open with the selected option in the middle of the list (React Aria only scrolls it into view at the edge).
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const list = listRef.current,
        el = list?.querySelector<HTMLElement>('[aria-selected="true"]');
      if (list && el)
        list.scrollTop +=
          el.getBoundingClientRect().top - list.getBoundingClientRect().top - (list.clientHeight - el.offsetHeight) / 2;
    });
    return () => cancelAnimationFrame(id);
  }, [listRef]);
  return (
    <div onKeyDown={onKeyDown} className="contents">
      <ListBox
        ref={listRef}
        aria-label={label}
        selectionMode="single"
        disallowEmptySelection
        autoFocus={autoFocus}
        selectedKeys={selected === undefined ? [] : [selected]}
        disabledKeys={disabled}
        onSelectionChange={(k: Selection) => {
          const key = k === 'all' ? undefined : ([...k][0] as Key | undefined);
          if (key !== undefined) onPick(Number(key));
        }}
        className={column}
        style={{ maxHeight }}
      >
        {values.map((v) => (
          <ListBoxItem key={v} id={v} textValue={pad(v)} className={option}>
            {pad(v)}
          </ListBoxItem>
        ))}
      </ListBox>
    </div>
  );
}

/** Figma Time Picker: Time Field (24-hour) with a popover of hour and minute lists. */
export function TimePicker({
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
  value,
  defaultValue,
  onChange,
  isOpen,
  defaultOpen,
  onOpenChange,
  minuteStep = 5,
  disabledHours,
  disabledMinutes,
  ...props
}: TimePickerProps) {
  const t = useMessages();
  const [innerValue, setInnerValue] = useState<Time | null>(defaultValue ?? null);
  const [innerOpen, setInnerOpen] = useState(defaultOpen ?? false);
  const time = value === undefined ? innerValue : value;
  const open = !props.isReadOnly && (isOpen ?? innerOpen);
  const setOpen = (o: boolean) => {
    setInnerOpen(o);
    onOpenChange?.(o);
  };
  const setTime = (t: Time | null) => {
    setInnerValue(t);
    onChange?.(t);
  };
  const chromeRef = useRef<HTMLDivElement>(null);
  const hoursRef = useRef<HTMLDivElement>(null);
  const minutesRef = useRef<HTMLDivElement>(null);
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => i * minuteStep);
  const maxH = Math.min(278, listHeight(Math.max(minutes.length, 4)));

  return (
    <DialogTrigger isOpen={open} onOpenChange={setOpen}>
      <AriaTimeField
        {...props}
        value={time}
        onChange={setTime}
        hourCycle={24}
        data-success={isSuccess || undefined}
        className={`group flex flex-col gap-8 ${className ?? ''}`}
      >
        {({ isInvalid, isDisabled }) => (
          <DateFieldBody
            {...{ label, labelInfo, description, errorMessage, isSuccess, successMessage, isOptional, variant, size }}
            chromeRef={chromeRef}
            endContent={
              props.isReadOnly ? null : (
                <AriaButton
                  aria-label={t('timePicker.choose')}
                  className={`${fieldButton} data-disabled:cursor-not-allowed`}
                >
                  <Clock aria-hidden />
                </AriaButton>
              )
            }
            fieldRadius="rounded-[calc(var(--shape-time-field-field)*var(--field-scale,1))]"
            isRequired={props.isRequired}
            isInvalid={isInvalid}
            isDisabled={isDisabled}
            isolateChrome
          >
            <DateSegments radius={segmentRadius.time} />
          </DateFieldBody>
        )}
      </AriaTimeField>
      <PopoverSurface
        triggerRef={chromeRef}
        placement="bottom start"
        showArrow={false}
        offset={4}
        className="rounded-(--shape-time-picker-popover)!"
      >
        <Dialog aria-label={t('timePicker.choose')} className="flex gap-4 p-8 outline-none">
          <Column
            maxHeight={maxH}
            label={t('timePicker.hours')}
            values={hours}
            selected={time?.hour}
            disabled={disabledHours}
            side="ArrowRight"
            autoFocus
            listRef={hoursRef}
            otherRef={minutesRef}
            onPick={(h) => setTime(new Time(h, time?.minute ?? 0))}
          />
          <span aria-hidden className="w-px self-stretch bg-(--border-color-secondary)" />
          <Column
            maxHeight={maxH}
            label={t('timePicker.minutes')}
            values={minutes}
            selected={time?.minute}
            disabled={disabledMinutes}
            side="ArrowLeft"
            listRef={minutesRef}
            otherRef={hoursRef}
            onPick={(m) => {
              setTime(new Time(time?.hour ?? 0, m));
              setOpen(false);
            }}
          />
        </Dialog>
      </PopoverSurface>
    </DialogTrigger>
  );
}
