import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Autocomplete,
  Button as AriaButton,
  Dialog,
  Group,
  Input,
  TextField as AriaTextField,
  useFilter,
  type TextFieldProps as AriaTextFieldProps,
} from 'react-aria-components';
import { CaretDown } from 'lucevias';
import { FieldMessages, type FieldSuccessProps } from '../HelperText/FieldMessages';
import type { HelperTextProps } from '../HelperText/HelperText';
import { fieldBase, fieldText, fieldVariants, type InputSize, type InputVariant } from '../Input/Input';
import { Label } from '../Label/Label';
import { ListBox, ListBoxItem } from '../ListBox/ListBox';
import { PopoverSurface } from '../Popover/Popover';
import { useIsDesktop } from '../ResponsiveDialog/ResponsiveDialog';
import { SearchField } from '../SearchField/SearchField';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { Sheet } from '../Sheet/Sheet';
import { countries, countryByIso, formatPhone, maxDigits, parseInternational, type Country } from './countries';
import { Flag } from './Flag';
import { cx } from '../../utils/cx';
import { localNames } from '../../utils/localNames';

export interface PhoneFieldProps
  extends Omit<
      AriaTextFieldProps,
      'children' | 'className' | 'value' | 'defaultValue' | 'onChange' | 'type' | 'inputMode'
    >,
    FieldSuccessProps {
  label?: ReactNode;
  labelInfo?: ReactNode;
  description?: ReactNode;
  /** Width of the country list, px. The list is never narrower than the field; by default it matches the field. */
  listWidth?: number;
  errorMessage?: HelperTextProps['children'];
  isOptional?: boolean;
  variant?: InputVariant;
  /** Figma "Size": the flag is 16 in sm, 20 in md and lg. */
  size?: InputSize;
  /** Figma `_Country Select` "Flag" and "Code": ISO 3166-1 alpha-2 ("RU", "US"). Controlled. */
  country?: string;
  defaultCountry?: string;
  onCountryChange?: (iso: string) => void;
  /** National number, digits only ("9121234567"). */
  value?: string;
  defaultValue?: string;
  /** Digits and the full number in E.164 ("+79121234567", empty while there are no digits). */
  onChange?: (digits: string, e164: string) => void;
  /** Placeholder; defaults to the country mask ("000 000-00-00"). */
  placeholder?: string;
  className?: string;
}

const sizes: Record<InputSize, string> = {
  sm: '[--field-scale:0.75] h-32 text-p3',
  md: 'h-40 text-p2',
  lg: 'h-48 text-p1',
};
// The flag is as far from the start as from the top and the bottom.
const flagEdge: Record<InputSize, string> = { sm: 'ps-7', md: 'ps-9', lg: 'ps-13' };
const chip =
  'flex shrink-0 cursor-default items-center gap-4 border-r border-primary bg-secondary pr-8 text-primary outline-none transition-colors duration-(--duration-fast) data-hovered:bg-tertiary data-pressed:bg-tertiary data-focus-visible:focus-ring-inset group-data-disabled:bg-state-disabled group-data-disabled:text-disabled group-data-readonly:border-secondary group-data-readonly:not-group-data-disabled:bg-transparent';

/**
 * Figma Phone Field: Input Group with `_Country Select` (flag, dial code, caret) in the start slot. The country list opens in a
 * Popover from 768 px and in a Sheet below, with search by name or code. The mask is shown as the placeholder and applied as you
 * type; pasting "+44 20…" switches the country. `type="tel"`, `autocomplete="tel-national"`.
 * shortcut: masks for 25 main countries; others take up to 15 digits unformatted. Add a row to countries.ts when one matters.
 */
export function PhoneField({
  label,
  labelInfo,
  description,
  errorMessage,
  isSuccess,
  successMessage,
  isOptional,
  variant = 'outline',
  size = 'md',
  country: countryProp,
  defaultCountry = 'RU',
  onCountryChange,
  value: valueProp,
  defaultValue = '',
  onChange,
  placeholder,
  listWidth,
  className,
  ...props
}: PhoneFieldProps) {
  const t = useMessages();
  const locale = useAppLocale();
  const [innerIso, setInnerIso] = useState(defaultCountry);
  const [inner, setInner] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const country = countryByIso(countryProp ?? innerIso) ?? countries[0];
  const digits = valueProp ?? inner;
  const shown = formatPhone(digits, country);
  const input = useRef<HTMLInputElement>(null);
  const group = useRef<HTMLDivElement>(null);
  const caret = useRef<number | null>(null); // digits before the caret, restored after formatting
  const desktop = useIsDesktop();
  const [, bump] = useState(0);

  const emit = (d: string, c: Country) => {
    setInner(d);
    onChange?.(d, d ? `+${c.dial}${d}` : '');
  };
  const pick = (c: Country) => {
    setInnerIso(c.iso);
    onCountryChange?.(c.iso);
    if (c !== country) emit(digits.slice(0, maxDigits(c)), c);
  };
  const type = (text: string) => {
    const intl = parseInternational(text, country);
    if (intl) {
      if (intl.country !== country) pick(intl.country);
      caret.current = null;
      return emit(intl.digits.slice(0, maxDigits(intl.country)), intl.country);
    }
    const el = input.current;
    let next = text.replace(/\D/g, '');
    let before = el ? text.slice(0, el.selectionStart ?? text.length).replace(/\D/g, '').length : next.length;
    // Backspace on a separator ("-", " ") removes the digit before it, as people expect.
    if (next === digits && text.length < shown.length && before > 0) {
      next = next.slice(0, before - 1) + next.slice(before);
      before--;
    }
    caret.current = before;
    bump((n) => n + 1); // re-render even when the digits did not change, so the caret is put back
    emit(next.slice(0, maxDigits(country)), country);
  };
  useLayoutEffect(() => {
    const el = input.current,
      n = caret.current;
    if (!el || n === null || document.activeElement !== el) return;
    caret.current = null;
    let pos = 0;
    for (let seen = 0; pos < shown.length && seen < n; pos++) if (/\d/.test(shown[pos])) seen++;
    el.setSelectionRange(pos, pos);
  });

  const list = (
    <CountryList
      fill={!desktop}
      selected={country}
      onPick={(c) => {
        pick(c);
        setOpen(false);
      }}
    />
  );
  return (
    <AriaTextField
      {...props}
      value={shown}
      onChange={type}
      type="tel"
      autoComplete="tel-national"
      data-success={isSuccess || undefined}
      className={`group flex flex-col gap-8 ${className ?? ''}`}
    >
      {label && (
        <Label
          size={size === 'sm' ? 'sm' : 'md'}
          isRequired={props.isRequired}
          isOptional={isOptional}
          info={labelInfo}
        >
          {label}
        </Label>
      )}
      <Group
        ref={group}
        className={cx(
          fieldBase,
          'gap-0! items-stretch overflow-hidden',
          sizes[size],
          variant !== 'underlined' && 'rounded-[calc(var(--shape-input-group-field)*var(--field-scale,1))]',
          fieldVariants[variant],
        )}
      >
        <AriaButton
          aria-label={t('phoneField.countryValue', {
            name: localNames('region', locale)?.(country.iso, country.name) ?? country.name,
            code: country.dial,
          })}
          aria-haspopup="dialog"
          aria-expanded={open}
          isDisabled={props.isDisabled || props.isReadOnly}
          onPress={() => setOpen(true)}
          className={`${chip} ${variant === 'underlined' ? 'ps-12' : flagEdge[size]}`}
        >
          <Flag name={country.flag} size={size === 'sm' ? 16 : 20} />
          <span className="tabular-nums">+{country.dial}</span>
          {!props.isReadOnly && <CaretDown aria-hidden className="size-16 text-icon-secondary caret-turn" />}
        </AriaButton>
        <Input ref={input} placeholder={placeholder ?? country.mask} className={`${fieldText} px-12 tabular-nums`} />
      </Group>
      <FieldMessages {...{ description, isSuccess, successMessage, errorMessage }} />
      {desktop ? (
        <PopoverSurface
          triggerRef={group}
          isOpen={open}
          onOpenChange={setOpen}
          placement="bottom start"
          showArrow={false}
          className="w-(--trigger-width) max-w-none!"
          style={listWidth ? { width: `max(var(--trigger-width), ${listWidth}px)` } : undefined}
        >
          <Dialog aria-label={t('phoneField.country')} className="flex max-h-[inherit] flex-col outline-none">
            {list}
          </Dialog>
        </PopoverSurface>
      ) : (
        <Sheet isOpen={open} onOpenChange={setOpen} detents={['large']} aria-label={t('phoneField.country')}>
          <div className="flex min-h-0 flex-1 flex-col px-16 pb-16">{list}</div>
        </Sheet>
      )}
    </AriaTextField>
  );
}

/** Figma country list: Search Field over List Items with the flag and the code. Search matches the name, ISO code and dial code. */
function CountryList({ selected, onPick, fill }: { selected: Country; onPick: (c: Country) => void; fill?: boolean }) {
  const t = useMessages();
  const locale = useAppLocale();
  const { contains } = useFilter({ sensitivity: 'base' });
  // In another language the list is sorted by the translated names; the English ones stay searchable.
  const items = useMemo(() => {
    const name = localNames('region', locale);
    if (!name) return countries.map((c) => ({ ...c, text: `${c.name} ${c.iso} +${c.dial}` }));
    return countries
      .map((c) => {
        const local = name(c.iso, c.name);
        return { ...c, name: local, text: `${local} ${c.name} ${c.iso} +${c.dial}` };
      })
      .sort((a, b) => a.name.localeCompare(b.name, locale));
  }, [locale]);
  return (
    <Autocomplete filter={contains}>
      {/* `max-h-[inherit]` carries the popover's height limit down here, so only the list scrolls and the search stays put. */}
      <div className="flex max-h-[inherit] min-h-0 flex-1 flex-col gap-8 p-8">
        <SearchField aria-label={t('phoneField.search')} placeholder={t('phoneField.placeholder')} autoFocus />
        <ListBox
          aria-label={t('phoneField.countries')}
          items={items}
          selectionMode="single"
          selectedKeys={[selected.iso]}
          disallowEmptySelection
          onSelectionChange={(keys) => {
            const k = [...keys][0];
            if (k) onPick(countryByIso(String(k))!);
          }}
          className={`-me-8 min-h-0 flex-1 overflow-auto scrollbar-inset-12! [--scrollbar-corner:4px] ${fill ? '' : 'max-h-320'}`}
          emptyLabel={t('phoneField.empty')}
        >
          {(c) => (
            <ListBoxItem id={c.iso} textValue={c.text} startContent={<Flag name={c.flag} size={20} />}>
              <span className="flex gap-8">
                <span className="truncate">{c.name}</span>
                <span className="ml-auto text-secondary tabular-nums">+{c.dial}</span>
              </span>
            </ListBoxItem>
          )}
        </ListBox>
      </div>
    </Autocomplete>
  );
}
