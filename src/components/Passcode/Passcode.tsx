import { useMessages } from '../LocaleProvider/useMessages';
import { useEffect, useState, type ReactNode } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { Backspace, Fingerprint } from 'lucevias';
import './Passcode.css';

export type PasscodeState = 'default' | 'error' | 'success' | 'locked';
export type PasscodeLength = 4 | 5 | 6;

export interface PasscodeProps {
  /** Figma "Title". */
  title: ReactNode;
  /** Figma "Dots › Length". */
  length?: PasscodeLength;
  /** Figma "State", set by you after `onComplete`: `error` shakes and clears, `locked` disables the keypad. */
  state?: PasscodeState;
  /** The line under the dots. It keeps its height in every state, so nothing jumps. */
  message?: ReactNode;
  /** Called with the code once all digits are in. */
  onComplete: (code: string) => void;
  /** Figma "Biometric": shows the Face ID / fingerprint key in the bottom-left. */
  onBiometric?: () => void;
  /** Figma "Forgot": a link under the keypad. */
  onForgot?: () => void;
  className?: string;
}

const dotTone: Record<PasscodeState, string> = {
  default: 'bg-(--color-icon-primary)',
  error: 'bg-status-danger',
  success: 'bg-status-success',
  locked: 'bg-(--color-icon-primary)',
};

const key =
  'flex size-72 cursor-default items-center justify-center rounded-full outline-none transition-colors duration-(--duration-fast) data-focus-visible:focus-ring data-disabled:opacity-40';

/**
 * Figma Passcode: title, dots, message line and a 3 × 4 keypad (72 px keys). Typing on a hardware keyboard works too:
 * digits and Backspace. Dots announce progress ("2 of 4 digits entered"); the message line is a live region.
 */
export function Passcode({
  title,
  length = 4,
  state = 'default',
  message,
  onComplete,
  onBiometric,
  onForgot,
  className = '',
}: PasscodeProps) {
  const t = useMessages();
  const [code, setCode] = useState('');
  const locked = state === 'locked';

  const full = code.length === length;

  // Error: let the shake play, then clear for the next try. Only a full code is cleared: digits of the next try stay.
  useEffect(() => {
    if (state !== 'error' || !full) return;
    const t = setTimeout(() => setCode(''), 500);
    return () => clearTimeout(t);
  }, [state, full]);

  const press = (d: string) => {
    if (locked || code.length >= length) return;
    const next = code + d;
    setCode(next);
    if (next.length === length) onComplete(next);
  };
  const erase = () => !locked && setCode((c) => c.slice(0, -1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, [contenteditable]')) return;
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') erase();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  // Error and success colour the dots only while the code is full; after the error clears, new dots are plain again.
  const tone = (state === 'error' || state === 'success') && full ? dotTone[state] : dotTone.default;
  const filled = state === 'success' ? length : code.length;
  return (
    <div className={`flex flex-col items-center gap-32 text-primary ${className}`}>
      <div className="flex flex-col items-center gap-16">
        <h2 className="m-0 text-center font-heading text-h4">{title}</h2>
        <div
          role="img"
          aria-label={t('passcode.entered', { count: code.length, total: length })}
          className={`flex gap-16 ${state === 'error' ? 'motion-safe:animate-[noda-passcode-shake_var(--duration-slower)_var(--ease-standard)]' : ''}`}
        >
          {Array.from({ length }, (_, i) => (
            <span
              key={i}
              className={`size-12 rounded-full transition-colors duration-(--duration-fast) ${i < filled ? tone : 'border-2 border-strong'}`}
            />
          ))}
        </div>
        <p
          aria-live="polite"
          className={`m-0 min-h-20 text-center text-p2 ${state === 'error' ? 'text-status-danger' : 'text-secondary'}`}
        >
          {message}
        </p>
      </div>
      <div className="grid grid-cols-3 gap-x-24 gap-y-16">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <AriaButton
            key={d}
            isDisabled={locked}
            onPress={() => press(d)}
            className={`${key} bg-fill-secondary font-heading text-h2 data-pressed:state-pressed`}
          >
            {d}
          </AriaButton>
        ))}
        {onBiometric ? (
          <AriaButton
            aria-label={t('passcode.biometrics')}
            isDisabled={locked}
            onPress={onBiometric}
            className={`${key} text-icon-primary data-pressed:bg-state-pressed [&_svg]:size-32`}
          >
            <Fingerprint />
          </AriaButton>
        ) : (
          <span className="size-72" />
        )}
        <AriaButton
          isDisabled={locked}
          onPress={() => press('0')}
          className={`${key} bg-fill-secondary font-heading text-h2 data-pressed:state-pressed`}
        >
          0
        </AriaButton>
        <AriaButton
          aria-label={t('passcode.delete')}
          isDisabled={locked || !code.length}
          onPress={erase}
          className={`${key} text-icon-primary data-pressed:bg-state-pressed [&_svg]:size-28`}
        >
          <Backspace />
        </AriaButton>
      </div>
      {onForgot && (
        <AriaButton
          onPress={onForgot}
          className="hit-area cursor-default rounded-8 text-p2 font-medium text-primary underline-offset-4 outline-none data-hovered:underline data-focus-visible:focus-ring"
        >
          {t('passcode.forgot')}
        </AriaButton>
      )}
    </div>
  );
}
