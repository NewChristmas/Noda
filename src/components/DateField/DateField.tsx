import { useContext, type ReactNode, type Ref } from 'react';
import {
  DateField as AriaDateField,
  DateInput,
  DateSegment,
  Group,
  GroupContext,
  type DateFieldProps as AriaDateFieldProps,
  type DateValue,
} from 'react-aria-components';
import { CalendarBlank } from 'lucevias';
import { FieldMessages, type FieldSuccessProps } from '../HelperText/FieldMessages';
import type { HelperTextProps } from '../HelperText/HelperText';
import { fieldBase, fieldSizes, fieldVariants, type InputSize, type InputVariant } from '../Input/Input';
import { Label } from '../Label/Label';
import { cx } from '../../utils/cx';
import { plainSpaces } from '../../utils/plainSpaces';

/** Segment radii from the shape tokens. Shared by Date Field, Date Range Field, Time Field and (later) Date Picker. */
export const segmentRadius = {
  date: {
    year: 'rounded-(--shape-date-field-year)',
    month: 'rounded-(--shape-date-field-month)',
    day: 'rounded-(--shape-date-field-day)',
  },
  start: {
    year: 'rounded-(--shape-date-range-field-start-year)',
    month: 'rounded-(--shape-date-range-field-start-month)',
    day: 'rounded-(--shape-date-range-field-start-day)',
  },
  end: {
    year: 'rounded-(--shape-date-range-field-end-year)',
    month: 'rounded-(--shape-date-range-field-end-month)',
    day: 'rounded-(--shape-date-range-field-end-day)',
  },
  time: {
    hour: 'rounded-(--shape-time-field-hours)',
    minute: 'rounded-(--shape-time-field-minutes)',
    second: 'rounded-(--shape-time-field-minutes)',
    dayPeriod: 'rounded-(--shape-time-field-minutes)',
  },
} as const satisfies Record<string, Record<string, string>>;

const segment =
  'inline-block px-1 tabular-nums outline-none caret-transparent data-[type=literal]:px-0 data-[type=literal]:whitespace-pre data-placeholder:text-placeholder data-disabled:text-disabled group-data-readonly:data-placeholder:not-data-focused:text-transparent ' +
  'data-focused:bg-accent data-focused:text-on-color';

/** The segments of one date or time input (`slot` = "start" | "end" inside a range). Place inside `DateFieldBody`. */
export function DateSegments({ radius, slot }: { radius: Partial<Record<string, string>>; slot?: 'start' | 'end' }) {
  return (
    <DateInput slot={slot} className="flex flex-wrap items-center">
      {(s) => {
        const text = plainSpaces(s.text);
        return (
          <DateSegment
            // React Aria finds the first segment, the one with the description, by identity: copy only what changes.
            segment={text === s.text ? s : { ...s, text }}
            className={`${segment} ${radius[s.type] ?? ''}`}
          />
        );
      }}
    </DateInput>
  );
}

export interface DateFieldChromeProps extends FieldSuccessProps {
  /** Figma "Label". */
  label?: ReactNode;
  /** Tooltip content for the label's info icon. */
  labelInfo?: ReactNode;
  /** Figma "Helper Text". */
  description?: ReactNode;
  errorMessage?: HelperTextProps['children'];
  isOptional?: boolean;
  /** Figma "Variant". */
  variant?: InputVariant;
  /** Figma "Size": sm 32, md 40, lg 48. */
  size?: InputSize;
  /** Figma "End icon". Default is the field's icon, left out in a read-only field; pass `null` to hide it. */
  endContent?: ReactNode;
  className?: string;
}

export interface DateFieldBodyProps extends Omit<DateFieldChromeProps, 'className'> {
  fieldRadius: string;
  isRequired?: boolean;
  isInvalid: boolean;
  isDisabled: boolean;
  /** Date Field and Time Field: the segment input is itself the labelled group, so the chrome must not claim that role too. */
  isolateChrome?: boolean;
  chromeRef?: Ref<HTMLDivElement>;
  /** One or more `DateSegments`. */
  children: ReactNode;
}

// The heights of Input.tsx as a minimum: at a large text size the segments take two lines.
const minHeights: Record<InputSize, string> = { sm: 'min-h-32', md: 'min-h-40', lg: 'min-h-48' };

/** Label, field chrome (Input.tsx shell), segments, end icon, helper text. */
export function DateFieldBody({
  label,
  labelInfo,
  description,
  errorMessage,
  isSuccess,
  successMessage,
  isOptional,
  variant = 'outline',
  size = 'md',
  endContent,
  fieldRadius,
  isRequired,
  isInvalid,
  isDisabled,
  isolateChrome,
  chromeRef,
  children,
}: DateFieldBodyProps) {
  const s = fieldSizes[size];
  const px = s.box.split(' ')[1];
  const inherited = useContext(GroupContext);
  const inner = isolateChrome ? <GroupContext.Provider value={inherited}>{children}</GroupContext.Provider> : children;
  const chrome = (
    <Group
      ref={chromeRef}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      className={cx(
        fieldBase,
        'items-center',
        variant !== 'underlined' && `${px} ${s.edge} ${fieldRadius}`,
        minHeights[size],
        'py-3',
        s.icon,
        s.text,
        fieldVariants[variant],
      )}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center text-primary group-data-disabled:text-disabled group-data-readonly:has-data-placeholder:text-transparent">
        {inner}
      </div>
      {endContent}
    </Group>
  );
  return (
    <>
      {label && (
        <Label size={size === 'sm' ? 'sm' : 'md'} isRequired={isRequired} isOptional={isOptional} info={labelInfo}>
          {label}
        </Label>
      )}
      {isolateChrome ? <GroupContext.Provider value={null}>{chrome}</GroupContext.Provider> : chrome}
      <FieldMessages {...{ description, isSuccess, successMessage, errorMessage }} />
    </>
  );
}

export interface DateFieldProps<T extends DateValue = DateValue>
  extends Omit<AriaDateFieldProps<T>, 'children' | 'className'>,
    DateFieldChromeProps {}

/** Figma Date Field: the Text Field frame with the value split into day, month and year segments. */
export function DateField<T extends DateValue>({
  label,
  labelInfo,
  description,
  errorMessage,
  isSuccess,
  successMessage,
  isOptional,
  variant,
  size,
  endContent,
  className,
  ...props
}: DateFieldProps<T>) {
  return (
    <AriaDateField
      shouldForceLeadingZeros
      {...props}
      data-success={isSuccess || undefined}
      className={`group flex flex-col gap-8 ${className ?? ''}`}
    >
      {({ isInvalid, isDisabled }) => (
        <DateFieldBody
          {...{ label, labelInfo, description, errorMessage, isSuccess, successMessage, isOptional, variant, size }}
          endContent={endContent === undefined && !props.isReadOnly ? <CalendarBlank aria-hidden /> : endContent}
          fieldRadius="rounded-[calc(var(--shape-date-field-field)*var(--field-scale,1))]"
          isRequired={props.isRequired}
          isInvalid={isInvalid}
          isDisabled={isDisabled}
          isolateChrome
        >
          <DateSegments radius={segmentRadius.date} />
        </DateFieldBody>
      )}
    </AriaDateField>
  );
}
