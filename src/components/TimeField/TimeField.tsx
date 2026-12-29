import {
  TimeField as AriaTimeField,
  type TimeFieldProps as AriaTimeFieldProps,
  type TimeValue,
} from 'react-aria-components';
import { Clock } from 'lucevias';
import { DateFieldBody, DateSegments, segmentRadius, type DateFieldChromeProps } from '../DateField/DateField';

export interface TimeFieldProps<T extends TimeValue = TimeValue>
  extends Omit<AriaTimeFieldProps<T>, 'children' | 'className'>,
    DateFieldChromeProps {}

/** Figma Time Field: hours and minutes segments (AM/PM for 12-hour locales; `hourCycle={24}` forces 24-hour). */
export function TimeField<T extends TimeValue>({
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
}: TimeFieldProps<T>) {
  return (
    <AriaTimeField
      {...props}
      data-success={isSuccess || undefined}
      className={`group flex flex-col gap-8 ${className ?? ''}`}
    >
      {({ isInvalid, isDisabled }) => (
        <DateFieldBody
          {...{ label, labelInfo, description, errorMessage, isSuccess, successMessage, isOptional, variant, size }}
          endContent={endContent === undefined && !props.isReadOnly ? <Clock aria-hidden /> : endContent}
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
  );
}
