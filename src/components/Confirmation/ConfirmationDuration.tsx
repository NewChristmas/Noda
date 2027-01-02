import type { ReactNode } from 'react';
import { useMessages } from '../LocaleProvider/useMessages';
import { InlineSelect } from '../InlineSelect/InlineSelect';
import { ListBoxItem } from '../ListBox/ListBox';
import { cx } from '../../utils/cx';

export type ConfirmationDurationValue = 'once' | 'hour' | 'always';

export interface ConfirmationDurationOption<T extends string = string> {
  value: T;
  label: string;
  /** What the choice covers, e.g. "Until you turn it off in Settings". Shown in the list only. */
  description?: ReactNode;
}

export interface ConfirmationDurationProps<T extends string = ConfirmationDurationValue> {
  /** Your own choices, the shortest first. Without it: `once`, `hour` and `always`. */
  options?: ConfirmationDurationOption<T>[];
  /** Controlled choice. */
  value?: T;
  /** The choice at the start. Defaults to the first option, which allows the least. */
  defaultValue?: T;
  onChange?: (value: T) => void;
  isDisabled?: boolean;
  /** Names the list for screen readers. */
  'aria-label'?: string;
  className?: string;
}

/** How long the permission lasts: once, for an hour, always. Put it last in `ConfirmationContent`. It only sets the time, the buttons still decide. */
export function ConfirmationDuration<T extends string = ConfirmationDurationValue>({
  options,
  defaultValue,
  onChange,
  className,
  'aria-label': label,
  ...props
}: ConfirmationDurationProps<T>) {
  const t = useMessages();
  const choices =
    options ??
    ([
      { value: 'once', label: t('confirmation.once') },
      { value: 'hour', label: t('confirmation.hour') },
      { value: 'always', label: t('confirmation.always') },
    ] as ConfirmationDurationOption<T>[]);
  return (
    // The list says the new choice itself: without "off" the live region around it would say it once more.
    <div aria-live="off" data-slot="confirmation-duration" className={cx('-ms-4 mt-4 flex max-w-full', className)}>
      <InlineSelect
        {...props}
        aria-label={label ?? t('confirmation.duration')}
        placement="bottom start"
        defaultValue={defaultValue ?? choices[0]?.value}
        onChange={(key) => onChange?.(key as T)}
      >
        {choices.map(({ value, label, description }) => (
          <ListBoxItem key={value} id={value} textValue={label} description={description}>
            {label}
          </ListBoxItem>
        ))}
      </InlineSelect>
    </div>
  );
}
