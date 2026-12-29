import { DateRangePicker, type DateRangePickerProps, type DateValue } from 'react-aria-components';
import { CalendarBlank } from 'lucevias';
import { DateFieldBody, DateSegments, segmentRadius, type DateFieldChromeProps } from '../DateField/DateField';

export interface DateRangeFieldProps<T extends DateValue = DateValue>
  extends Omit<DateRangePickerProps<T>, 'children' | 'className'>,
    DateFieldChromeProps {}

/** Figma Date Range Field: two Date Field inputs (start, end) in one frame. Built on RAC DateRangePicker without a popover. */
export function DateRangeField<T extends DateValue>({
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
}: DateRangeFieldProps<T>) {
  return (
    <DateRangePicker
      shouldForceLeadingZeros
      {...props}
      data-success={isSuccess || undefined}
      className={`group flex flex-col gap-8 ${className ?? ''}`}
    >
      {({ isInvalid, isDisabled }) => (
        <DateFieldBody
          {...{ label, labelInfo, description, errorMessage, isSuccess, successMessage, isOptional, variant, size }}
          endContent={endContent === undefined && !props.isReadOnly ? <CalendarBlank aria-hidden /> : endContent}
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
      )}
    </DateRangePicker>
  );
}
