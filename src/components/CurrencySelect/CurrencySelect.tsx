import { useMemo } from 'react';
import { Button as AriaButton, Select as AriaSelect, SelectValue, type Key } from 'react-aria-components';
import { CaretDown } from 'lucevias';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { Flag } from '../PhoneField/Flag';
import { ListBox, ListBoxItem } from '../ListBox/ListBox';
import { MenuPopover } from '../Menu/Menu';
import { commonCurrencies, type Currency } from './currencies';
import { cx } from '../../utils/cx';
import { localNames } from '../../utils/localNames';

export type CurrencySelectSize = 'sm' | 'md';
export type CurrencySelectVariant = 'filled' | 'ghost';

export interface CurrencySelectProps {
  /** Selected currency code (controlled). */
  value?: string;
  defaultValue?: string;
  onChange?: (code: string) => void;
  /** The choice. Defaults to a short list of common currencies. */
  currencies?: Currency[];
  /** sm 28 px, md 36 px. */
  size?: CurrencySelectSize;
  /** `filled` is a tinted pill, `ghost` has no fill until hovered. */
  variant?: CurrencySelectVariant;
  isDisabled?: boolean;
  /** Name of the control. Default "Currency". */
  'aria-label'?: string;
  className?: string;
}

/** The round mark of a currency: its icon, its flag, or its first letter. */
export function CurrencyMark({ currency, size = 20 }: { currency: Currency; size?: 16 | 20 | 24 }) {
  const box = { 16: 'size-16', 20: 'size-20', 24: 'size-24' }[size];
  if (currency.icon)
    return (
      <span
        aria-hidden
        className={`flex ${box} shrink-0 items-center justify-center overflow-hidden rounded-full [&_svg]:size-full`}
      >
        {currency.icon}
      </span>
    );
  if (currency.flag) return <Flag name={currency.flag} size={size} className="!rounded-full" />;
  return (
    <span
      aria-hidden
      className={`flex ${box} shrink-0 items-center justify-center rounded-full bg-tertiary text-c2 font-medium text-secondary`}
    >
      {currency.code[0]}
    </span>
  );
}

const sizes: Record<CurrencySelectSize, { h: string; mark: 16 | 20; text: string }> = {
  sm: { h: 'h-28 ps-4 pe-8 gap-4', mark: 16, text: 'text-p3' },
  md: { h: 'h-36 ps-8 pe-10 gap-6', mark: 20, text: 'text-p2' },
};

/** A compact currency picker: a pill with the mark and the code that opens the list. Sits inside amount fields and headers. */
export function CurrencySelect({
  value,
  defaultValue,
  onChange,
  currencies = commonCurrencies,
  size = 'md',
  variant = 'filled',
  isDisabled,
  'aria-label': labelProp,
  className = '',
}: CurrencySelectProps) {
  const t = useMessages();
  const label = labelProp ?? t('currencySelect.label');
  const locale = useAppLocale();
  // Built-in currencies are named in the app's language, also in a shorter list; names you wrote stay.
  const shown = useMemo(() => {
    const name = localNames('currency', locale);
    const isBuiltIn = (c: Currency) => commonCurrencies.some((b) => b.code === c.code && b.name === c.name);
    return currencies.map((c) => ({ ...c, id: c.code, name: name && isBuiltIn(c) ? name(c.code, c.name) : c.name }));
  }, [currencies, locale]);
  const s = sizes[size];
  const byCode = (code: Key | null) => currencies.find((c) => c.code === code);
  return (
    <AriaSelect
      aria-label={label}
      selectedKey={value}
      defaultSelectedKey={defaultValue ?? (value === undefined ? currencies[0]?.code : undefined)}
      onSelectionChange={(k) => k != null && onChange?.(String(k))}
      isDisabled={isDisabled}
      className={`inline-flex ${className}`}
    >
      {({ isOpen }) => (
        <>
          <AriaButton
            className={cx(
              'inline-flex shrink-0 cursor-default items-center rounded-full font-medium text-primary outline-none press-scale',
              'transition-[background-color,scale] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
              'data-focus-visible:focus-ring data-disabled:text-disabled',
              s.h,
              s.text,
              variant === 'filled' ? 'bg-tertiary data-hovered:bg-state-hover' : 'data-hovered:bg-state-hover',
              isOpen ? 'bg-state-pressed' : '',
            )}
          >
            <SelectValue className="contents">
              {({ selectedItem, selectedText }) => {
                const c =
                  byCode((selectedItem as { id?: Key } | null)?.id ?? null) ??
                  currencies.find((x) => x.code === selectedText);
                return c ? (
                  <>
                    <CurrencyMark currency={c} size={s.mark} />
                    <span>{c.code}</span>
                  </>
                ) : (
                  <span className="text-secondary">—</span>
                );
              }}
            </SelectValue>
            <CaretDown
              aria-hidden
              className={`size-16 shrink-0 text-icon-secondary transition-transform duration-(--duration-medium) ease-standard motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
            />
          </AriaButton>
          <MenuPopover placement="bottom end" className="min-w-240">
            <ListBox items={shown} className="max-h-320">
              {(c) => (
                <ListBoxItem
                  id={c.code}
                  textValue={`${c.code} ${c.name ?? ''}`.trim()}
                  startContent={<CurrencyMark currency={c} size={20} />}
                  description={c.name}
                >
                  {c.code}
                </ListBoxItem>
              )}
            </ListBox>
          </MenuPopover>
        </>
      )}
    </AriaSelect>
  );
}

export type { Currency };
export { commonCurrencies };
