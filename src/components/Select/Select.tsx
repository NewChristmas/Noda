import { useContext, type ReactNode, type Ref } from 'react';
import {
  Button as AriaButton,
  Select as AriaSelect,
  ButtonContext,
  LabelContext,
  SelectValue,
  type SelectProps as AriaSelectProps,
} from 'react-aria-components';
import { CaretDown } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { chipClasses } from '../Chip/Chip';
import { FieldMessages, type FieldSuccessProps } from '../HelperText/FieldMessages';
import type { HelperTextProps } from '../HelperText/HelperText';
import {
  buttonFieldVariants,
  fieldBase,
  fieldOpen,
  fieldSizes,
  fieldVariants,
  type InputSize,
  type InputVariant,
} from '../Input/Input';
import { ReadOnlyField, type ReadOnlyFieldProps } from '../Input/ReadOnlyField';
import { Label } from '../Label/Label';
import { ListBox, type ListBoxProps } from '../ListBox/ListBox';
import { MenuPopover } from '../Menu/Menu';
import { cx } from '../../utils/cx';
import { ellipsis } from '../../utils/label';

export interface SelectProps<T extends object, M extends 'single' | 'multiple' = 'single'>
  extends Omit<AriaSelectProps<T, M>, 'children' | 'className' | 'items'>,
    FieldSuccessProps {
  /** Figma "Label". */
  label?: ReactNode;
  /** Tooltip content for the label's info icon. */
  labelInfo?: ReactNode;
  /** Figma "Helper Text". */
  description?: ReactNode;
  errorMessage?: HelperTextProps['children'];
  isOptional?: boolean;
  /** Shows the value without the list. It stays focusable and is sent with the form, unlike a disabled one. */
  isReadOnly?: boolean;
  /** Figma "Variant". */
  variant?: InputVariant;
  /** Figma "Size": sm 32, md 40, lg 48; with an inside label md 56, lg 64. */
  size?: InputSize;
  /** Figma "Label placement". */
  labelPlacement?: 'outside' | 'inside';
  /** Figma "Start icon". */
  startContent?: ReactNode;
  /** Most chips shown in the trigger for `selectionMode="multiple"`; the rest collapse into "+N". */
  maxVisibleTags?: number;
  /** Dynamic collection, as in React Aria. */
  items?: Iterable<T>;
  /** `ListBoxItem`s / `ListBoxSection`s, or a function of an item when `items` is set. */
  children: ReactNode | ((item: T) => ReactNode);
  /** Passed to the popup ListBox (empty state, loading). */
  listBoxProps?: Pick<ListBoxProps<T>, 'isLoading' | 'emptyLabel' | 'renderEmptyState'>;
  className?: string;
}

const minHeights: Record<InputSize, string> = { sm: 'min-h-32', md: 'min-h-40', lg: 'min-h-48' };

/** The field of a read-only Select. React Aria hands the name, the description and the ref to the button; this takes them. */
function ReadOnlyTrigger(props: ReadOnlyFieldProps) {
  const button = useContext(ButtonContext) as (ReadOnlyFieldProps & { ref?: Ref<HTMLElement> }) | null;
  const label = useContext(LabelContext) as { id?: string } | null;
  return (
    <ReadOnlyField
      {...props}
      ref={button?.ref as Ref<HTMLDivElement>}
      aria-label={button?.['aria-label']}
      // The button is named by its label and its value; a text box says its value by itself.
      aria-labelledby={props['aria-labelledby'] ?? (label?.id || button?.['aria-labelledby'])}
      aria-describedby={button?.['aria-describedby']}
    />
  );
}

/** Figma Select: the Text Field chrome, a chevron and a ListBox in a popover as wide as the field. */
export function Select<T extends object, M extends 'single' | 'multiple' = 'single'>({
  label,
  labelInfo,
  description,
  errorMessage,
  isSuccess,
  successMessage,
  isOptional,
  isReadOnly: isReadOnlyProp,
  variant = 'outline',
  size = 'md',
  labelPlacement = 'outside',
  startContent,
  maxVisibleTags = 2,
  items,
  children,
  listBoxProps,
  className,
  placeholder: placeholderProp,
  ...props
}: SelectProps<T, M>) {
  const t = useMessages();
  const isReadOnly = isReadOnlyProp && !props.isDisabled;
  const placeholder = placeholderProp ?? t('common.select');
  const inside = labelPlacement === 'inside' && !!label && props.selectionMode !== 'multiple';
  const s = fieldSizes[size];
  const [h, px] = (inside ? s.inside : s.box).split(' ');
  const labelEl = label && (
    <Label
      size={inside ? 'inside' : size === 'sm' ? 'sm' : 'md'}
      isRequired={props.isRequired}
      isOptional={isOptional}
      info={inside ? undefined : labelInfo}
    >
      {label}
    </Label>
  );
  // A read-only list can't be opened to see what is behind “+N”, so all chips are shown and wrap.
  const showAll = isReadOnly && props.selectionMode === 'multiple';
  const chrome = cx(
    fieldBase,
    'w-full items-center text-left',
    variant !== 'underlined' &&
      `${px} ${inside ? s.edgeInside : s.edge} rounded-[calc(var(--shape-select-field)*var(--field-scale,1))]`,
    showAll ? `${minHeights[size]} py-4` : h,
    s.icon,
    isReadOnly ? fieldVariants[variant] : buttonFieldVariants[variant],
  );
  const content = (
    <>
      {startContent}
      <span className="flex min-w-0 flex-1 flex-col">
        {inside && labelEl}
        <SelectValue
          className={`flex min-w-0 items-center gap-4 text-left text-primary ${isReadOnly ? 'data-placeholder:text-transparent' : 'data-placeholder:text-placeholder'} ${showAll ? 'flex-wrap' : ''} group-data-disabled:text-disabled group-data-disabled:**:text-disabled [&_[slot=description]]:hidden ${inside ? 'h-24 text-p1' : s.text}`}
        >
          {({ isPlaceholder, state, defaultChildren }) => {
            if (isPlaceholder || props.selectionMode !== 'multiple') return defaultChildren;
            const names = [...state.selectionManager.selectedKeys].map(
              (k) => state.collection.getItem(k)?.textValue ?? String(k),
            );
            const shown = showAll ? names.length : maxVisibleTags;
            const tag = chipClasses('soft', 'default', 'sm');
            return (
              <>
                {names.slice(0, shown).map((n) => (
                  <span key={n} className={`${tag} min-w-0 shrink!`}>
                    {ellipsis(n)}
                  </span>
                ))}
                {names.length > shown && <span className={tag}>+{names.length - shown}</span>}
              </>
            );
          }}
        </SelectValue>
      </span>
    </>
  );
  return (
    <AriaSelect
      {...(props as AriaSelectProps<T, M>)}
      {...(isReadOnly && { isOpen: false, 'data-readonly': true })}
      placeholder={placeholder}
      data-success={isSuccess || undefined}
      className={`group flex flex-col gap-8 ${className ?? ''}`}
    >
      {({ isInvalid, isOpen }) => (
        <>
          {!inside && labelEl}
          {isReadOnly ? (
            <ReadOnlyTrigger isInvalid={isInvalid} className={chrome}>
              {content}
            </ReadOnlyTrigger>
          ) : (
            <AriaButton
              data-invalid={isInvalid || undefined}
              className={cx(chrome, 'cursor-default', isOpen && fieldOpen[variant])}
            >
              {content}
              <CaretDown
                aria-hidden
                className="text-icon-primary! group-data-disabled:text-icon-disabled! caret-turn"
              />
            </AriaButton>
          )}
          <FieldMessages {...{ description, isSuccess, successMessage, errorMessage }} />
          {/* The list follows the field's curve, and each option sits concentric inside it (outer radius minus the 4 px list padding). */}
          <MenuPopover
            placement="bottom start"
            offset={4}
            className="w-(--trigger-width) max-w-none! rounded-(--shape-select-field)! [--radius-outer:var(--shape-select-field)] [--pad:4px] [&_[role=option]]:nested-radius"
          >
            <ListBox
              aria-label={typeof label === 'string' ? label : t('common.options')}
              items={items}
              size={size === 'sm' ? 'sm' : 'md'}
              {...listBoxProps}
            >
              {children}
            </ListBox>
          </MenuPopover>
        </>
      )}
    </AriaSelect>
  );
}
