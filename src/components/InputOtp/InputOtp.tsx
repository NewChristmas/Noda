import { useRef, useState, type ClipboardEvent, type ReactNode } from 'react';
import { Input, TextField as AriaTextField, type TextFieldProps as AriaTextFieldProps } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { FieldMessages, type FieldSuccessProps } from '../HelperText/FieldMessages';
import type { HelperTextProps } from '../HelperText/HelperText';
import type { InputSize } from '../Input/Input';
import { Label } from '../Label/Label';

export interface InputOtpProps
  extends Omit<
      AriaTextFieldProps,
      'children' | 'className' | 'onChange' | 'value' | 'defaultValue' | 'type' | 'inputMode'
    >,
    FieldSuccessProps {
  /** Figma "Length": number of digits. 6 is split 3 + 3. */
  maxLength?: number;
  size?: InputSize;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Fires once when the last digit is entered. */
  onComplete?: (value: string) => void;
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: HelperTextProps['children'];
  className?: string;
}

const sizes: Record<InputSize, string> = {
  sm: '[--field-scale:0.75] size-32 text-p2',
  md: 'size-40 text-p1',
  lg: 'size-48 font-heading text-h5',
};
const slotBase =
  'relative flex min-w-0 items-center justify-center rounded-[calc(var(--shape-otp-slot-container)*var(--field-scale,1))] bg-primary font-medium text-primary transition-[border-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none';

/**
 * One visually hidden input draws the slots, so it behaves as a single field: typing, Backspace, arrows,
 * paste and SMS autofill (`one-time-code`) are native. Digits only.
 * shortcut: no letters or custom charset, add a `pattern` prop when codes can contain letters.
 */
export function InputOtp({
  maxLength = 6,
  size = 'md',
  value: valueProp,
  defaultValue = '',
  onChange,
  onComplete,
  label,
  description,
  errorMessage,
  isSuccess,
  successMessage,
  className,
  ...props
}: InputOtpProps) {
  const t = useMessages();
  const [inner, setInner] = useState(defaultValue);
  const [focused, setFocused] = useState(false);
  const [caret, setCaret] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  const value = valueProp ?? inner;

  const change = (raw: string) => {
    const v = raw.replace(/\D/g, '').slice(0, maxLength);
    setInner(v);
    onChange?.(v);
    if (v.length === maxLength && value.length !== maxLength) onComplete?.(v);
  };
  const paste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    change(e.clipboardData.getData('text'));
  };
  const active = Math.min(caret, maxLength - 1);
  const name = props['aria-label'] ?? (label ? undefined : t('inputOtp.label', { count: maxLength }));

  return (
    <AriaTextField
      {...props}
      aria-label={name}
      value={value}
      onChange={change}
      data-success={isSuccess || undefined}
      className={`group flex w-fit max-w-full flex-col gap-8 ${className ?? ''}`}
    >
      {({ isInvalid, isDisabled, isReadOnly }) => (
        <>
          {label && (
            <Label size={size === 'sm' ? 'sm' : 'md'} isRequired={props.isRequired}>
              {label}
            </Label>
          )}
          <div className="relative flex items-center gap-8">
            {Array.from({ length: maxLength }, (_, i) => {
              const isActive = focused && i === active && !isDisabled;
              const border = isDisabled
                ? 'border border-disabled bg-state-disabled text-disabled!'
                : isInvalid
                  ? `border border-status-danger ${isActive ? 'shadow-[inset_0_0_0_1px_var(--border-color-status-danger)] forced-focus-inset' : ''}`
                  : isSuccess && !isReadOnly
                    ? `border border-status-success ${isActive ? 'shadow-[inset_0_0_0_1px_var(--border-color-status-success)] forced-focus-inset' : ''}`
                    : isActive
                      ? 'border border-focus shadow-[inset_0_0_0_1px_var(--border-color-focus)] forced-focus-inset'
                      : isReadOnly
                        ? 'border border-secondary bg-transparent! forced-colors:border-dashed'
                        : 'border border-strong';
              return (
                <span key={i} className="contents">
                  {maxLength === 6 && i === 3 && (
                    <span
                      aria-hidden
                      className="w-8 shrink-0 rounded-(--shape-input-otp-separator) border-t-2 border-strong group-data-readonly:border-secondary"
                    />
                  )}
                  <span aria-hidden className={`${slotBase} ${sizes[size]} ${border}`}>
                    {/* Each typed character pops into its slot. */}
                    {value[i] && (
                      <span key={value[i]} className="enter-pop">
                        {value[i]}
                      </span>
                    )}
                    {isActive && !isReadOnly && !value[i] && (
                      <span className="h-16 w-px bg-accent motion-safe:animate-pulse" />
                    )}
                  </span>
                </span>
              );
            })}
            <Input
              ref={ref}
              maxLength={maxLength}
              inputMode="numeric"
              autoComplete="one-time-code"
              onPaste={paste}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onSelect={(e) => setCaret(e.currentTarget.selectionStart ?? 0)}
              onClick={(e) => e.currentTarget.setSelectionRange(value.length, value.length)}
              className="absolute inset-0 size-full cursor-text bg-transparent text-transparent caret-transparent opacity-0 outline-none selection:bg-transparent"
            />
          </div>
          <FieldMessages {...{ description, isSuccess, successMessage, errorMessage }} />
        </>
      )}
    </AriaTextField>
  );
}
