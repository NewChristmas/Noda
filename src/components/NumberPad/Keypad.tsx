import { useEffect, useRef, type ReactNode } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { Backspace } from 'lucevias';
import { cx } from '../../utils/cx';

const HOLD_MS = 500;
const REPEAT_MS = 80;

export interface KeypadProps {
  onDigit: (digit: string) => void;
  onDelete: () => void;
  /** The bottom-left key: a decimal separator, biometrics. Without it the place stays empty. */
  startKey?: ReactNode;
  /** Other keys of a hardware keyboard, such as the separator. */
  onOtherKey?: (key: string) => void;
  deleteLabel: string;
  isDisabled?: boolean;
  isDeleteDisabled?: boolean;
  /** Classes of every key, of the digits and of the delete key. */
  keyClassName: string;
  digitClassName: string;
  deleteClassName: string;
  className: string;
}

/**
 * The 3 × 4 keys shared by Number Pad and Passcode. A hardware keyboard types into it as well, unless the focus is in
 * a text field or the keypad is behind an open dialog. Holding the delete key erases one digit after another.
 */
export function Keypad({
  onDigit,
  onDelete,
  startKey,
  onOtherKey,
  deleteLabel,
  isDisabled,
  isDeleteDisabled,
  keyClassName,
  digitClassName,
  deleteClassName,
  className,
}: KeypadProps) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isDisabled || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')) return;
      // An open dialog hides the page behind it this way.
      if (root.current?.closest('[inert], [aria-hidden=true]')) return;
      if (/^[0-9]$/.test(e.key)) onDigit(e.key);
      else if (e.key === 'Backspace') onDelete();
      else onOtherKey?.(e.key);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  const erase = useRef(onDelete);
  useEffect(() => {
    erase.current = onDelete;
  });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hasRepeated = useRef(false);
  const stop = () => clearTimeout(timer.current);
  const repeat = () => {
    hasRepeated.current = true;
    erase.current();
    timer.current = setTimeout(repeat, REPEAT_MS);
  };
  const isDeleteOff = isDisabled || isDeleteDisabled;
  // A key that gets disabled while it is held never hears of the release.
  useEffect(() => {
    if (isDeleteOff) clearTimeout(timer.current);
    return () => clearTimeout(timer.current);
  }, [isDeleteOff]);

  const digit = (d: string) => (
    <AriaButton
      key={d}
      isDisabled={isDisabled}
      onPress={() => onDigit(d)}
      className={cx('touch-manipulation', keyClassName, digitClassName)}
    >
      {d}
    </AriaButton>
  );
  return (
    <div ref={root} className={cx('grid grid-cols-3', className)}>
      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(digit)}
      {startKey || <span />}
      {digit('0')}
      <AriaButton
        aria-label={deleteLabel}
        isDisabled={isDeleteOff}
        onPressStart={() => {
          stop();
          hasRepeated.current = false;
          timer.current = setTimeout(repeat, HOLD_MS);
        }}
        onPressEnd={stop}
        onPress={() => !hasRepeated.current && onDelete()}
        className={cx('touch-manipulation', keyClassName, deleteClassName)}
      >
        <Backspace aria-hidden />
      </AriaButton>
    </div>
  );
}
