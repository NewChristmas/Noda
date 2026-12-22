import type { ReactNode } from 'react';
import {
  Button as AriaButton,
  Select as AriaSelect,
  SelectValue,
  composeRenderProps,
  type SelectProps as AriaSelectProps,
} from 'react-aria-components';
import { CaretDown, CaretUp } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { chipClasses } from '../Chip/Chip';
import { HelperText, type HelperTextProps } from '../HelperText/HelperText';
import {
  buttonFieldVariants,
  fieldBase,
  fieldOpen,
  fieldSizes,
  type InputSize,
  type InputVariant,
} from '../Input/Input';
import { Label } from '../Label/Label';
import { ListBox, type ListBoxProps } from '../ListBox/ListBox';
import { MenuPopover } from '../Menu/Menu';
import { cx } from '../../utils/cx';
import { ellipsis } from '../../utils/label';

export interface SelectProps<T extends object, M extends 'single' | 'multiple' = 'single'>
  extends Omit<AriaSelectProps<T, M>, 'children' | 'className' | 'items'> {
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

/** Figma Select: the Text Field chrome, a chevron and a ListBox in a popover as wide as the field. */
export function Select<T extends object, M extends 'single' | 'multiple' = 'single'>({
  label,
  labelInfo,
  description,
  errorMessage,
  isOptional,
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
  return (
    <AriaSelect
      {...(props as AriaSelectProps<T, M>)}
      placeholder={placeholder}
      className={`group flex flex-col gap-8 ${className ?? ''}`}
    >
      {({ isInvalid, isOpen }) => (
        <>
          {!inside && labelEl}
          <AriaButton
            data-invalid={isInvalid || undefined}
            className={composeRenderProps('', () =>
              cx(
                fieldBase,
                'w-full cursor-default items-center text-left',
                variant !== 'underlined' && `${px} rounded-(--shape-select-field)`,
                h,
                s.icon,
                buttonFieldVariants[variant],

                isOpen && fieldOpen[variant],
              ),
            )}
          >
            {startContent}
            <span className="flex min-w-0 flex-1 flex-col">
              {inside && labelEl}
              <SelectValue
                className={`flex min-w-0 items-center gap-4 text-left text-primary data-placeholder:text-placeholder group-data-disabled:text-disabled ${inside ? 'h-24 text-p1' : s.text}`}
              >
                {({ isPlaceholder, state, defaultChildren }) => {
                  if (isPlaceholder || props.selectionMode !== 'multiple') return defaultChildren;
                  const names = [...state.selectionManager.selectedKeys].map(
                    (k) => state.collection.getItem(k)?.textValue ?? String(k),
                  );
                  const tag = chipClasses('soft', 'default', 'sm');
                  return (
                    <>
                      {names.slice(0, maxVisibleTags).map((n) => (
                        <span key={n} className={`${tag} min-w-0 shrink!`}>
                          {ellipsis(n)}
                        </span>
                      ))}
                      {names.length > maxVisibleTags && <span className={tag}>+{names.length - maxVisibleTags}</span>}
                    </>
                  );
                }}
              </SelectValue>
            </span>
            {isOpen ? (
              <CaretUp aria-hidden className="text-icon-primary!" />
            ) : (
              <CaretDown aria-hidden className="text-icon-primary!" />
            )}
          </AriaButton>
          {description && <HelperText size="sm">{description}</HelperText>}
          <HelperText type="error" size="sm">
            {errorMessage}
          </HelperText>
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
