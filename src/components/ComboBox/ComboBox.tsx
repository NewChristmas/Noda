import { useContext, useEffect, useRef, type ReactNode, type Ref, type RefObject } from 'react';
import {
  Button as AriaButton,
  ComboBox as AriaComboBox,
  ComboBoxStateContext,
  Group,
  Input as AriaInput,
  type InputProps,
  type ComboBoxProps as AriaComboBoxProps,
} from 'react-aria-components';
import { CaretDown, X } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { FieldMessages, type FieldSuccessProps } from '../HelperText/FieldMessages';
import type { HelperTextProps } from '../HelperText/HelperText';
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

export interface ComboBoxProps<T extends object>
  extends Omit<AriaComboBoxProps<T>, 'children' | 'className'>,
    FieldSuccessProps {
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
  /** Shows the list toggle (caret) at the end. With `showClear`, Clear takes its place while the field has text. Off in Autocomplete. */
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

interface EndButtonProps {
  showClear: boolean;
  showToggle: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
}

/**
 * The end of the field: the list toggle, and Clear in its place once there is text. Then the list opens by typing, by the
 * arrow keys or by a press on the field.
 */
function EndButton({ showClear, showToggle, inputRef }: EndButtonProps) {
  const t = useMessages();
  const state = useContext(ComboBoxStateContext);
  if (showClear && state?.inputValue)
    return (
      <AriaButton
        slot={null}
        excludeFromTabOrder
        aria-label={t('common.clear')}
        className={fieldButton}
        onPress={() => {
          state.setSelectedKey(null);
          state.setInputValue('');
          // Clear leaves with the text, so the focus moves on to the field.
          inputRef.current?.focus();
        }}
      >
        <X aria-hidden className="size-16! text-icon-primary!" />
      </AriaButton>
    );
  if (!showToggle) return null;
  return (
    <AriaButton aria-label={t('comboBox.show')} className={fieldButton}>
      <CaretDown aria-hidden className="text-icon-primary! group-data-disabled:text-icon-disabled! caret-turn" />
    </AriaButton>
  );
}

/** With Clear in place of the toggle, a press on the field opens the whole list. */
function FieldInput({ opensOnPress, ...props }: InputProps & { opensOnPress: boolean; ref: Ref<HTMLInputElement> }) {
  const state = useContext(ComboBoxStateContext);
  return (
    <AriaInput
      {...props}
      onClick={() => {
        if (opensOnPress && state?.inputValue && !state.isOpen) state.open(null, 'manual');
      }}
    />
  );
}

/** Figma Combo Box: the Text Field chrome with a list toggle, or Clear once there is text, over a ListBox in a popover as wide as the field. */
export function ComboBox<T extends object>({
  label,
  labelInfo,
  description,
  errorMessage,
  isSuccess,
  successMessage,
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
  const inputRef = useRef<HTMLInputElement>(null);
  const canClear = showClear && !props.isReadOnly && !props.isDisabled;
  return (
    // Figma designs empty and loading popups, so the list opens even when it has no options.
    <AriaComboBox
      allowsEmptyCollection
      {...(props as AriaComboBoxProps<T>)}
      data-success={isSuccess || undefined}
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
              variant !== 'underlined' &&
                `${px} ${s.edge} rounded-[calc(var(--shape-combo-box-field)*var(--field-scale,1))]`,
              h,
              s.icon,
              fieldVariants[variant],
              isOpen && fieldOpen[variant],
            )}
          >
            {startContent}
            <FieldInput
              ref={inputRef}
              opensOnPress={canClear && showToggle}
              placeholder={placeholder}
              className={`${fieldText} flex-1 ${s.text}`}
            />
            {!props.isReadOnly && <EndButton showClear={canClear} showToggle={showToggle} inputRef={inputRef} />}
          </Group>
          <FieldMessages {...{ description, isSuccess, successMessage, errorMessage }} />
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
