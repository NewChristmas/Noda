import { useContext, useEffect, useRef, type ReactNode } from 'react';
import {
  Button as AriaButton,
  ComboBox as AriaComboBox,
  ComboBoxStateContext,
  Group,
  Input as AriaInput,
  type ComboBoxProps as AriaComboBoxProps,
} from 'react-aria-components';
import { CaretDown, X } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { HelperText, type HelperTextProps } from '../HelperText/HelperText';
import {
  fieldBase,
  fieldButton,
  fieldOpen,
  fieldSizes,
  fieldText,
  fieldVariants,
  type InputSize,
  type InputVariant,
} from '../Input/Input';
import { Label } from '../Label/Label';
import { ListBox, type ListBoxProps } from '../ListBox/ListBox';
import { PopoverSurface } from '../Popover/Popover';
import { cx } from '../../utils/cx';

export interface ComboBoxProps<T extends object> extends Omit<AriaComboBoxProps<T>, 'children' | 'className'> {
  /** Figma "Label". */
  label?: ReactNode;
  /** Tooltip content for the label's info icon. */
  labelInfo?: ReactNode;
  /** Figma "Helper Text". */
  description?: ReactNode;
  errorMessage?: HelperTextProps['children'];
  isOptional?: boolean;
  /** Figma "Variant". */
  variant?: InputVariant;
  /** Figma "Size": sm 32, md 40, lg 48. */
  size?: InputSize;
  /** Figma "Start icon". */
  startContent?: ReactNode;
  /** Figma "State = open": opens or closes the list from outside (React Aria has no such prop). */
  isOpen?: boolean;
  /** Opens the list on mount. */
  defaultOpen?: boolean;
  /** Figma "Placeholder". */
  placeholder?: string;
  /** Shows the list toggle (caret) at the end. Off in Autocomplete. */
  showToggle?: boolean;
  /** Shows the Clear button while the field has text (Figma "Filled = true"). */
  showClear?: boolean;
  /** Dynamic collection, as in React Aria. */
  items?: Iterable<T>;
  /** `ListBoxItem`s / `ListBoxSection`s, or a function of an item when `items` is set. */
  children: ReactNode | ((item: T) => ReactNode);
  /** Passed to the popup ListBox (empty state, loading). */
  listBoxProps?: Pick<ListBoxProps<T>, 'isLoading' | 'emptyLabel' | 'renderEmptyState'>;
  /** Extra classes for the popover, for example another shape token. */
  popoverClassName?: string;
  className?: string;
}

/** React Aria's ComboBox has no `isOpen`: drive its state from the prop. */
function OpenSync({ isOpen }: { isOpen?: boolean }) {
  const state = useContext(ComboBoxStateContext);
  const ref = useRef(state);
  ref.current = state;
  // biome-ignore lint/correctness/useExhaustiveDependencies: follows the controlled `isOpen` only; `state` is read at that moment.
  useEffect(() => {
    if (isOpen === undefined || !state) return;
    // Deferred: the collection and focus are not ready in the first effect.
    const id = setTimeout(() => (isOpen ? ref.current?.open(null, 'input') : ref.current?.close()), 50);
    return () => clearTimeout(id);
  }, [isOpen]);
  return null;
}

function Clear() {
  const t = useMessages();
  const state = useContext(ComboBoxStateContext);
  if (!state?.inputValue) return null;
  return (
    <AriaButton
      slot={null}
      excludeFromTabOrder
      aria-label={t('common.clear')}
      className={`${fieldButton} group-data-disabled:hidden`}
      onPress={() => {
        state.setSelectedKey(null);
        state.setInputValue('');
      }}
    >
      <X aria-hidden className="size-16! text-icon-primary!" />
    </AriaButton>
  );
}

/** Figma Combo Box: the Text Field chrome with a clear button and a list toggle over a ListBox in a popover as wide as the field. */
export function ComboBox<T extends object>({
  label,
  labelInfo,
  description,
  errorMessage,
  isOptional,
  variant = 'outline',
  size = 'md',
  startContent,
  showToggle = true,
  showClear = true,
  isOpen: isOpenProp,
  defaultOpen,
  items,
  children,
  listBoxProps,
  popoverClassName,
  className,
  placeholder,
  ...props
}: ComboBoxProps<T>) {
  const t = useMessages();
  const s = fieldSizes[size];
  const [h, px] = s.box.split(' ');
  return (
    // Figma designs empty and loading popups, so the list opens even when it has no options.
    <AriaComboBox
      allowsEmptyCollection
      {...(props as AriaComboBoxProps<T>)}
      className={`group flex flex-col gap-8 ${className ?? ''}`}
    >
      {({ isOpen }) => (
        <>
          <OpenSync isOpen={props.isReadOnly ? undefined : (isOpenProp ?? (defaultOpen || undefined))} />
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
            className={cx(
              fieldBase,
              'items-center',
              variant !== 'underlined' && `${px} ${s.edge} rounded-(--shape-combo-box-field)`,
              h,
              s.icon,
              fieldVariants[variant],
              isOpen && fieldOpen[variant],
            )}
          >
            {startContent}
            <AriaInput placeholder={placeholder} className={`${fieldText} flex-1 ${s.text}`} />
            {showClear && !props.isReadOnly && <Clear />}
            {showToggle && !props.isReadOnly && (
              <AriaButton aria-label={t('comboBox.show')} className={fieldButton}>
                <CaretDown
                  aria-hidden
                  className="text-icon-primary! group-data-disabled:text-icon-disabled! caret-turn"
                />
              </AriaButton>
            )}
          </Group>
          {description && <HelperText size="sm">{description}</HelperText>}
          <HelperText type="error" size="sm">
            {errorMessage}
          </HelperText>
          <PopoverSurface
            placement="bottom start"
            offset={4}
            showArrow={false}
            className={`w-(--trigger-width) max-w-none! overflow-hidden rounded-(--shape-combo-box-field)! ${popoverClassName ?? ''}`}
          >
            <ListBox
              aria-label={typeof label === 'string' ? label : t('common.options')}
              items={items}
              size={size === 'sm' ? 'sm' : 'md'}
              {...listBoxProps}
            >
              {children}
            </ListBox>
          </PopoverSurface>
        </>
      )}
    </AriaComboBox>
  );
}
