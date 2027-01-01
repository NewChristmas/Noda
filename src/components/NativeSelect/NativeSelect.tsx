import { useId, type ReactNode, type SelectHTMLAttributes } from 'react';
import { Group } from 'react-aria-components';
import { CaretUpDown, WarningCircle } from 'lucevias';
import type { FieldSuccessProps } from '../HelperText/FieldMessages';
import { HelperText } from '../HelperText/HelperText';
import { fieldBase, fieldSizes, fieldVariants, type InputSize, type InputVariant } from '../Input/Input';
import { Label } from '../Label/Label';
import { useReadOnlySelect } from '../../utils/useReadOnlySelect';
import { cx } from '../../utils/cx';

export interface NativeSelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'className'>,
    FieldSuccessProps {
  label?: ReactNode;
  /** Figma "Required": adds the asterisk and `aria-required`. */
  isRequired?: boolean;
  isOptional?: boolean;
  isDisabled?: boolean;
  /** Shows the value without the list. It stays focusable and is sent with the form, unlike a disabled one. */
  isReadOnly?: boolean;
  isInvalid?: boolean;
  /** Figma "Helper Text". */
  description?: ReactNode;
  errorMessage?: ReactNode;
  variant?: InputVariant;
  size?: InputSize;
  /** Figma "Start icon". */
  startContent?: ReactNode;
  /** `<option>` / `<optgroup>` elements. */
  children?: ReactNode;
  className?: string;
}

/** Figma Native Select: a real `<select>` in the shared field chrome. The system picker does the opening. */
export function NativeSelect({
  label,
  isRequired,
  isOptional,
  isDisabled,
  isReadOnly: isReadOnlyProp,
  isInvalid,
  description,
  errorMessage,
  isSuccess,
  successMessage,
  variant = 'outline',
  size = 'md',
  startContent,
  children,
  className,
  id,
  ...props
}: NativeSelectProps) {
  const isReadOnly = isReadOnlyProp && !isDisabled;
  const locked = useReadOnlySelect(isReadOnly);
  const uid = useId();
  const selectId = id ?? `${uid}-select`;
  const helpId = `${uid}-help`;
  const s = fieldSizes[size];
  const [h, px] = s.box.split(' ');
  const success = isSuccess && !isInvalid && successMessage;
  const message = (isInvalid && errorMessage) || success || description;
  return (
    <div
      data-disabled={isDisabled || undefined}
      data-readonly={isReadOnly || undefined}
      data-success={isSuccess || undefined}
      className={`group flex flex-col gap-8 ${className ?? ''}`}
    >
      {label && (
        <Label htmlFor={selectId} size={size === 'sm' ? 'sm' : 'md'} isRequired={isRequired} isOptional={isOptional}>
          {label}
        </Label>
      )}
      <Group
        isDisabled={isDisabled}
        isInvalid={isInvalid}
        className={cx(
          fieldBase,
          'relative items-center',
          variant !== 'underlined' &&
            `${px} ${s.edge} rounded-[calc(var(--shape-native-select-field)*var(--field-scale,1))]`,
          h,
          s.icon,
          fieldVariants[variant],
        )}
      >
        {startContent}
        <select
          {...props}
          {...locked}
          id={selectId}
          disabled={isDisabled}
          required={isRequired}
          aria-required={isRequired || undefined}
          aria-invalid={isInvalid || undefined}
          aria-describedby={message ? helpId : undefined}
          className={`${s.text} h-full w-full min-w-0 cursor-default text-ellipsis appearance-none bg-transparent ${isReadOnly ? 'pointer-events-none' : 'pr-24'} text-primary outline-none disabled:text-disabled`}
        >
          {children}
        </select>
        {!isReadOnly && (
          <CaretUpDown
            aria-hidden
            className={`pointer-events-none absolute text-icon-secondary ${variant === 'underlined' ? 'inset-e-0' : size === 'lg' ? 'inset-e-16' : 'inset-e-12'}`}
          />
        )}
      </Group>
      {message && (
        <div id={helpId}>
          {isInvalid && errorMessage ? (
            <p className="m-0 flex items-center gap-4 text-p3 wrap-anywhere text-status-danger">
              <WarningCircle aria-hidden className="size-16 shrink-0 text-icon-status-danger" />
              {errorMessage}
            </p>
          ) : (
            <HelperText type={success ? 'success' : 'description'} size="sm">
              {success || description}
            </HelperText>
          )}
        </div>
      )}
    </div>
  );
}
