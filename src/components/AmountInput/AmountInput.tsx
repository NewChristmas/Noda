import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Input as AriaInput,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
} from 'react-aria-components';
import { RollingText } from '../NumberValue/RollingText';
import { cx } from '../../utils/cx';
import { useEdgeFade } from '../../utils/useEdgeFade';
import { useAppLocale } from '../LocaleProvider/useMessages';

export interface AmountInputProps
  extends Omit<AriaTextFieldProps, 'value' | 'defaultValue' | 'onChange' | 'children' | 'type' | 'inputMode'> {
  /** The amount as a plain decimal string with a dot: "1234.5". Empty string = no amount. */
  value?: string;
  defaultValue?: string;
  /** Called with the plain decimal string; use `Number(value)` for arithmetic. */
  onChange?: (value: string) => void;
  /** Shown before the number, for example "$" or "₽". Scales with it and dims while the field is empty. */
  prefix?: ReactNode;
  /** Shown after the number, for example "₽" or "/mo". */
  suffix?: ReactNode;
  /** Formatting locale for group and decimal separators. Default: the user's locale. */
  locale?: string;
  /** Digits after the decimal separator. 0 forbids a fraction. Default 2. */
  maxFractionDigits?: number;
  /** Largest and smallest font size in px. The number shrinks between them to fit the width, and then scrolls. Default 64 and 24. */
  maxFontSize?: number;
  minFontSize?: number;
  /** Text shown while empty. Default "0". */
  placeholder?: string;
  /** Which keyboard a phone opens. `none`: no keyboard, for a field with a Number Pad under it. Default `decimal`, or `numeric` without a fraction. */
  inputMode?: 'none' | 'decimal' | 'numeric';
  /** Where the number sits in the field. Default `center`. */
  align?: 'center' | 'start';
  className?: string;
}

/**
 * Turns typed text into a plain decimal string: drops group separators, keeps one decimal separator
 * (the locale's one or "."), trims leading zeros and extra fraction digits. `"1,234.5"` → `"1234.5"`.
 */
export function normalizeAmount(
  raw: string,
  maxFractionDigits = 2,
  { group = ',', decimal = '.' }: { group?: string; decimal?: string } = {},
) {
  let s = raw.split(group).join('').replace(/\s/g, '');
  if (decimal !== '.') s = s.split(decimal).join('.');
  s = s.replace(/[^\d.]/g, '');
  const sep = s.indexOf('.');
  let int = (sep < 0 ? s : s.slice(0, sep)).replace(/\D/g, '');
  let frac =
    sep < 0
      ? null
      : s
          .slice(sep + 1)
          .replace(/\D/g, '')
          .slice(0, maxFractionDigits);
  if (maxFractionDigits === 0) frac = null;
  int = int.replace(/^0+(?=\d)/, '');
  if (frac !== null && int === '') int = '0';
  return frac === null ? int : `${int}.${frac}`;
}

/** Group and decimal separators of a locale. */
export function separators(locale?: string) {
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  return {
    group: parts.find((p) => p.type === 'group')?.value ?? ',',
    decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.',
  };
}

/**
 * A large amount field (transfers, payments, exchanges). The number shrinks to fit its width, new digits rise in,
 * and changed digits roll. The native input stays on top with transparent text, so the caret, selection,
 * paste and screen readers work as usual.
 */
export function AmountInput({
  value: valueProp,
  defaultValue = '',
  onChange,
  prefix,
  suffix,
  locale: localeProp,
  maxFractionDigits = 2,
  maxFontSize = 64,
  minFontSize = 24,
  placeholder = '0',
  align = 'center',
  inputMode = maxFractionDigits ? 'decimal' : 'numeric',
  className,
  ...props
}: AmountInputProps) {
  const locale = useAppLocale(localeProp);
  const sep = useMemo(() => separators(locale), [locale]);
  const [inner, setInner] = useState(() =>
    normalizeAmount(defaultValue, maxFractionDigits, { group: '', decimal: '.' }),
  );
  const value = valueProp ?? inner;
  const display = useMemo(() => {
    if (!value) return '';
    const [int, frac] = value.split('.');
    const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, sep.group);
    return frac === undefined ? grouped : `${grouped}${sep.decimal}${frac}`;
  }, [value, sep]);

  // Fit: measure the row at the largest size and scale the font down to the container width.
  const box = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLSpanElement>(null);
  const [fontSize, setFontSize] = useState(maxFontSize);
  // Too long even at the smallest size: the row scrolls, and the side with hidden digits fades.
  const [isCut, setIsCut] = useState(false);
  const { ref: scroller, mask, measure } = useEdgeFade<HTMLDivElement>();
  // biome-ignore lint/correctness/useExhaustiveDependencies: refit the font size whenever the shown text changes.
  useLayoutEffect(() => {
    const fit = () => {
      if (!box.current || !probe.current) return;
      const available = box.current.clientWidth;
      const needed = probe.current.scrollWidth;
      const fitting = needed ? (maxFontSize * available) / needed : maxFontSize;
      setFontSize(Math.max(minFontSize, Math.min(maxFontSize, fitting)));
      setIsCut(fitting < minFontSize);
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [display, maxFontSize, minFontSize, prefix, suffix]);

  // While typing the browser keeps the caret in view. A value from outside (a Number Pad) grows at the end, so show the end.
  const lastDisplay = useRef(display);
  useLayoutEffect(() => {
    const el = scroller.current;
    if (lastDisplay.current !== display && el && !el.contains(document.activeElement)) el.scrollLeft = el.scrollWidth;
    lastDisplay.current = display;
  }, [display, scroller]);

  // Separators come and go as you type, and the browser would move the caret to the end. It stays next to the same digit:
  // as many digits follow it as before the formatting.
  const field = useRef<HTMLInputElement>(null);
  const digitsAfterCaret = useRef<number | null>(null);
  const countDigits = (text: string) => [...text].filter((c) => /\d/.test(c) || c === sep.decimal).length;
  const placeCaret = () => {
    const after = digitsAfterCaret.current;
    digitsAfterCaret.current = null;
    if (after === null || !field.current) return;
    let index = 0;
    while (index < display.length && countDigits(display.slice(index)) > after) index++;
    field.current.setSelectionRange(index, index);
  };
  useLayoutEffect(placeCaret);

  const empty = !display;
  const affix = `shrink-0 whitespace-nowrap transition-colors duration-(--duration-medium) ease-standard motion-reduce:transition-none ${empty ? 'text-placeholder' : 'text-secondary'}`;
  const row = (content: ReactNode) => (
    <>
      {prefix != null && <span className={affix}>{prefix}</span>}
      {content}
      {suffix != null && <span className={`${affix} ml-[0.15em]`}>{suffix}</span>}
    </>
  );

  return (
    <AriaTextField
      {...props}
      value={display}
      onChange={(raw) => {
        const next = normalizeAmount(raw, maxFractionDigits, sep);
        const input = field.current;
        const end = input?.selectionStart;
        if (input && end != null) {
          const fraction = raw.split(sep.decimal)[1] ?? '';
          const dropped = Math.max(0, fraction.length - maxFractionDigits);
          digitsAfterCaret.current = Math.max(0, countDigits(raw.slice(end)) - dropped);
          // Only a separator was deleted, or a digit too many was typed: nothing renders, so put the text back here.
          if (next === value) {
            input.value = display;
            placeCaret();
          }
        }
        if (valueProp === undefined) setInner(next);
        onChange?.(next);
      }}
      className={`relative block w-full ${className ?? ''}`}
    >
      <div ref={box} className="relative w-full overflow-hidden rounded-8 has-data-focus-visible:focus-ring">
        {/* Invisible copy at the largest size: the width the number would need. */}
        <span
          ref={probe}
          aria-hidden
          className="invisible absolute top-0 left-0 inline-flex font-heading whitespace-pre tabular-nums"
          style={{ fontSize: maxFontSize }}
        >
          {row(display || placeholder)}
        </span>
        <div
          ref={scroller}
          onScroll={measure}
          className="overflow-x-auto overflow-y-hidden [scrollbar-width:none]"
          style={{ maskImage: isCut ? mask : undefined }}
        >
          <div
            className={cx(
              'flex w-max min-w-full items-baseline font-heading leading-[1.2] tabular-nums transition-[font-size] duration-(--duration-medium) ease-standard motion-reduce:transition-none',
              align === 'start' ? 'justify-start' : 'justify-center',
            )}
            style={{ fontSize }}
          >
            {row(
              <span className="relative inline-grid shrink-0">
                <RollingText text={display || placeholder} className={empty ? 'text-placeholder' : 'text-primary'} />
                <AriaInput
                  ref={field}
                  inputMode={inputMode}
                  autoComplete="off"
                  className="absolute inset-0 -mr-2 w-[calc(100%+2px)] min-w-0 bg-transparent p-0 text-transparent caret-(--text-color-primary) outline-none [font:inherit] selection:bg-(--background-color-accent-subtle)"
                />
              </span>,
            )}
          </div>
        </div>
      </div>
    </AriaTextField>
  );
}
