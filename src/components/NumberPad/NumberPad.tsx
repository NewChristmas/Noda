import { useState, useSyncExternalStore, type HTMLAttributes } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { cx } from '../../utils/cx';
import { normalizeAmount, separators } from '../AmountInput/AmountInput';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { Keypad } from './Keypad';

export type NumberPadVariant = 'plain' | 'filled';

export interface NumberPadProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children'> {
  /** The number as a plain decimal string with a dot: "1234.5". The same format as in Amount Input. Empty string = nothing typed. */
  value?: string;
  defaultValue?: string;
  /** Called with the new string; use `Number(value)` for arithmetic. */
  onChange?: (value: string) => void;
  /** `plain` (default): digits on the page. `filled`: every key has a surface. */
  variant?: NumberPadVariant;
  /** Digits after the decimal separator. 0 removes the separator key. Default 2. */
  maxFractionDigits?: number;
  /** Digits before the decimal separator. Default 9. */
  maxIntegerDigits?: number;
  /** Decides which separator the key shows. Default: the user's locale. */
  locale?: string;
  isDisabled?: boolean;
}

const key =
  'flex min-h-56 min-w-0 cursor-default items-center justify-center rounded-(--shape-button-container) text-primary outline-none press-scale transition-[scale,opacity] duration-(--duration-fast) data-hovered:state-hover data-pressed:state-pressed data-focus-visible:focus-ring data-disabled:opacity-40';
const digit = 'font-heading text-h3';

const variants: Record<NumberPadVariant, string> = {
  plain: '',
  filled: 'bg-fill-secondary',
};

const never = () => () => {};

/**
 * Digits, a decimal separator and delete, for typing an amount on a phone without the system keyboard. It shows no
 * number itself: put it under an Amount Input with `inputMode="none"` and give both the same `value`.
 */
export function NumberPad({
  value: valueProp,
  defaultValue = '',
  onChange,
  variant = 'plain',
  maxFractionDigits = 2,
  maxIntegerDigits = 9,
  locale: localeProp,
  isDisabled,
  className,
  ...props
}: NumberPadProps) {
  const t = useMessages();
  const locale = useAppLocale(localeProp);
  // The server doesn't know the user's locale: the key starts with a dot there and changes after hydration.
  const separator = useSyncExternalStore(
    never,
    () => separators(locale).decimal,
    () => separators(locale ?? 'en').decimal,
  );
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;

  const change = (next: string) => {
    if (isDisabled || next === value) return;
    if (valueProp === undefined) setInner(next);
    onChange?.(next);
  };
  const type = (char: string) => {
    const next = normalizeAmount(value + char, maxFractionDigits);
    if (next.split('.')[0].length <= maxIntegerDigits) change(next);
  };

  return (
    <div role="group" aria-label={t('numberPad.label')} {...props} className={cx('w-full', className)}>
      <Keypad
        onDigit={type}
        onDelete={() => change(value.slice(0, -1))}
        onOtherKey={(k) => (k === '.' || k === ',') && type('.')}
        deleteLabel={t('numberPad.delete')}
        isDisabled={isDisabled}
        startKey={
          maxFractionDigits > 0 && (
            <AriaButton
              aria-label={t('numberPad.decimal')}
              isDisabled={isDisabled}
              onPress={() => type('.')}
              className={cx('touch-manipulation', key, digit, variants[variant])}
            >
              {separator}
            </AriaButton>
          )
        }
        keyClassName={key}
        digitClassName={cx(digit, variants[variant])}
        deleteClassName="text-icon-primary [&_svg]:size-24"
        className="gap-8"
      />
      {/* The number stands in another element, so a screen reader hears it from here. */}
      <span aria-live="polite" className="sr-only">
        {value.replace('.', separator)}
      </span>
    </div>
  );
}
