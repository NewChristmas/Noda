import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button as AriaButton, FieldErrorContext, ListBox, ListBoxItem, type Key } from 'react-aria-components';
import { CaretDown, CaretRight, Check } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { FieldMessages, type FieldSuccessProps } from '../HelperText/FieldMessages';
import {
  buttonFieldVariants,
  fieldBase,
  fieldOpen,
  fieldSizes,
  fieldVariants,
  type InputSize,
  type InputVariant,
} from '../Input/Input';
import { ReadOnlyField } from '../Input/ReadOnlyField';
import { Label } from '../Label/Label';
import { PopoverSurface } from '../Popover/Popover';
import { cx } from '../../utils/cx';

export interface CascaderOption {
  /** Unique among siblings; the value is the path of ids. */
  id: Key;
  label: string;
  /** Figma Option "Type = parent": the next level. */
  children?: CascaderOption[];
  /** Figma Option "State = disabled". */
  isDisabled?: boolean;
}

export interface CascaderProps extends FieldSuccessProps {
  /** Figma "Menu": the first level; each option's `children` is the next level. */
  options: CascaderOption[];
  /** Figma "Select → value": the selected path of ids, e.g. `['ru', 'msk', 'tverskaya']`. */
  value?: Key[];
  defaultValue?: Key[];
  onChange?: (path: Key[]) => void;
  /** Figma "Open". */
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  /** Figma "Size": sm 32, md 40, lg 48. */
  size?: InputSize;
  variant?: InputVariant;
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  placeholder?: string;
  /** Joins the labels in the field. */
  separator?: string;
  /** Open the next column on `hover` (desktop, mouse only) or only on `click`. Keyboard and touch always use activation. */
  expandTrigger?: 'hover' | 'click';
  isRequired?: boolean;
  isDisabled?: boolean;
  /** Shows the value without the list. It stays focusable, unlike a disabled one. */
  isReadOnly?: boolean;
  isInvalid?: boolean;
  className?: string;
}

function useControlled<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void) {
  const [inner, setInner] = useState(defaultValue);
  const v = value === undefined ? inner : value;
  return [
    v,
    (n: T) => {
      if (value === undefined) setInner(n);
      onChange?.(n);
    },
  ] as const;
}

/** The options of each column along `path`, stopping at a leaf. */
function columnsFor(options: CascaderOption[], path: Key[]) {
  const cols = [options];
  for (const id of path) {
    const next = cols[cols.length - 1].find((o) => o.id === id)?.children;
    if (!next?.length) break;
    cols.push(next);
  }
  return cols;
}

// The width of a level, `w-216` below.
const COLUMN = 216;

/** Figma Cascader: the Select field chrome and one list per level in a popover. */
export function Cascader({
  options,
  value,
  defaultValue = [],
  onChange,
  isOpen,
  defaultOpen = false,
  onOpenChange,
  size = 'md',
  variant = 'outline',
  label,
  description,
  errorMessage,
  isSuccess,
  successMessage,
  placeholder: placeholderProp,
  separator = ' / ',
  expandTrigger = 'hover',
  isRequired,
  isDisabled,
  isReadOnly,
  isInvalid,
  className,
}: CascaderProps) {
  const t = useMessages();
  const placeholder = placeholderProp ?? t('common.select');
  const [path, setPath] = useControlled(value, defaultValue, onChange);
  const [isShown, setOpen] = useControlled(isOpen, defaultOpen, onOpenChange);
  const locked = isReadOnly && !isDisabled;
  const open = isShown && !locked;
  const [active, setActive] = useState<Key[]>(path);
  const trigger = useRef<HTMLButtonElement>(null);
  const cols = useRef<(HTMLDivElement | null)[]>([]);
  const labelId = `${useId()}-l`;
  const s = fieldSizes[size];
  const [h, px] = s.box.split(' ');

  const text = columnsFor(options, path)
    .map((c, i) => c.find((o) => o.id === path[i])?.label)
    .filter(Boolean)
    .join(separator);
  const toggle = (next: boolean) => {
    if (next) setActive(path);
    setOpen(next);
  };
  // Focus after React has rendered the new column.
  const focusColumn = (i: number) =>
    requestAnimationFrame(() => {
      const column = cols.current[i];
      column?.querySelector<HTMLElement>('[data-selected], [role=option]')?.focus();
      // On a narrow screen the column may be out of sight.
      column?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });

  const activate = (col: number, o: CascaderOption, fromKeyboard = false) => {
    if (o.children?.length) {
      setActive([...active.slice(0, col), o.id]);
      if (fromKeyboard) focusColumn(col + 1);
    } else {
      setPath([...active.slice(0, col), o.id]);
      setOpen(false);
      trigger.current?.focus();
    }
  };

  const onKeyDown = (e: KeyboardEvent, col: number, list: CascaderOption[]) => {
    const id = (e.target as HTMLElement).closest('[data-key]')?.getAttribute('data-key');
    const o = list.find((x) => String(x.id) === id);
    if (e.key === 'ArrowRight' && o?.children?.length && !o.isDisabled) {
      e.preventDefault();
      activate(col, o, true);
    } else if (e.key === 'ArrowLeft' && col > 0) {
      e.preventDefault();
      setActive(active.slice(0, col - 1));
      focusColumn(col - 1);
    }
    // Moving within a column closes the levels to its right: they belong to the previous item.
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') setActive(active.slice(0, col));
  };

  const columns = columnsFor(options, active);
  // On a narrow screen the levels scroll sideways. Opening one there by hover would move the next one under the pointer and
  // open it too, so it takes a press.
  const hasRoom = (count: number) => count * COLUMN <= window.innerWidth - 24;

  const chrome = cx(
    fieldBase,
    'w-full items-center text-left',
    variant !== 'underlined' && `${px} ${s.edge} rounded-[calc(var(--shape-select-field)*var(--field-scale,1))]`,
    h,
    s.icon,
    locked ? fieldVariants[variant] : buttonFieldVariants[variant],
  );
  const content = (
    <span
      className={`min-w-0 flex-1 truncate [direction:rtl] text-left ${s.text} ${text ? 'text-primary' : 'text-placeholder'} group-data-disabled:text-disabled`}
    >
      {/* rtl puts the ellipsis at the start of a long path; bdi keeps the text itself left-to-right. */}
      <bdi id={`${labelId}-value`}>{text || (locked ? '' : placeholder)}</bdi>
    </span>
  );

  return (
    <div
      data-disabled={isDisabled || undefined}
      data-readonly={locked || undefined}
      data-success={isSuccess || undefined}
      className={`group flex flex-col gap-8 ${className ?? ''}`}
    >
      {label && (
        <Label id={labelId} size={size === 'sm' ? 'sm' : 'md'} isRequired={isRequired}>
          {label}
        </Label>
      )}
      {locked ? (
        <ReadOnlyField
          aria-labelledby={label ? labelId : undefined}
          aria-label={label ? undefined : t('common.options')}
          isInvalid={isInvalid}
          className={chrome}
        >
          {content}
        </ReadOnlyField>
      ) : (
        <AriaButton
          ref={trigger}
          isDisabled={isDisabled}
          aria-labelledby={label ? `${labelId} ${labelId}-value` : undefined}
          aria-haspopup="tree"
          aria-expanded={open}
          data-invalid={isInvalid || undefined}
          onPress={() => toggle(!open)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' && !open) {
              e.preventDefault();
              toggle(true);
            }
          }}
          className={cx(chrome, 'cursor-default', open && fieldOpen[variant])}
        >
          {content}
          <CaretDown aria-hidden className="text-icon-primary! group-data-disabled:text-icon-disabled! caret-turn" />
        </AriaButton>
      )}
      <FieldErrorContext.Provider
        value={{ isInvalid: !!isInvalid, validationErrors: [], validationDetails: {} as ValidityState }}
      >
        <FieldMessages {...{ description, isSuccess, successMessage, errorMessage }} />
      </FieldErrorContext.Provider>
      <PopoverSurface
        triggerRef={trigger}
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : t('common.options')}
        isOpen={open}
        onOpenChange={toggle}
        placement="bottom start"
        offset={4}
        showArrow={false}
        className="max-w-[calc(100vw-24px)]! overflow-hidden rounded-(--shape-cascader-popover)! [--pad:4px] [--radius-outer:var(--shape-cascader-popover)]"
      >
        <div className="flex max-h-[inherit] overflow-x-auto">
          {columns.map((list, i) => (
            <div
              key={i}
              ref={(el) => {
                cols.current[i] = el;
              }}
              onKeyDown={(e) => onKeyDown(e, i, list)}
              className={`max-h-[inherit] w-216 shrink-0 overflow-auto scrollbar-inset-4 ${i > 0 ? 'border-l border-secondary' : ''}`}
            >
              <ListBox
                aria-label={t('cascader.level', { level: i + 1 })}
                autoFocus={i === 0 ? 'first' : false}
                selectionMode="single"
                disallowEmptySelection
                selectedKeys={active[i] === undefined ? [] : [active[i]]}
                disabledKeys={list.filter((o) => o.isDisabled).map((o) => o.id)}
                onAction={(k) => {
                  const o = list.find((x) => x.id === k);
                  if (o) activate(i, o, true);
                }}
                className="py-4 ps-4 outline-none"
              >
                {list.map((o) => (
                  <ListBoxItem
                    key={o.id}
                    id={o.id}
                    textValue={o.label}
                    onHoverStart={() => {
                      if (expandTrigger === 'hover' && hasRoom(i + 2) && !o.isDisabled && o.children?.length)
                        activate(i, o);
                    }}
                    className="flex h-36 cursor-default items-center gap-8 nested-radius px-12 text-p2 text-primary outline-none transition-colors duration-(--duration-fast) ease-standard data-disabled:text-disabled data-focus-visible:focus-ring-inset data-hovered:bg-state-hover data-selected:bg-accent-subtle data-selected:forced-highlight data-selected:font-medium motion-reduce:transition-none"
                  >
                    {({ isSelected }) => (
                      <>
                        <span className="min-w-0 flex-1 truncate">{o.label}</span>
                        {o.children?.length ? (
                          <CaretRight
                            aria-hidden
                            className={`size-16 shrink-0 ${isSelected ? 'text-icon-accent' : 'text-icon-secondary'}`}
                          />
                        ) : isSelected ? (
                          <Check aria-hidden className="size-16 shrink-0 text-icon-accent" />
                        ) : null}
                      </>
                    )}
                  </ListBoxItem>
                ))}
              </ListBox>
            </div>
          ))}
        </div>
      </PopoverSurface>
    </div>
  );
}
