import { createContext, useContext, type ReactNode } from 'react';
import {
  Header,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  ListBoxSection as AriaListBoxSection,
  Text,
  composeRenderProps,
  type ListBoxItemProps as AriaListBoxItemProps,
  type ListBoxProps as AriaListBoxProps,
  type ListBoxSectionProps as AriaListBoxSectionProps,
} from 'react-aria-components';
import { Check } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { CheckboxIndicator } from '../Checkbox/Checkbox';
import { EmptyState } from '../EmptyState/EmptyState';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../../utils/cx';

export type ListBoxVariant = 'plain' | 'bordered';
export type ListBoxSize = 'sm' | 'md';

const SizeContext = createContext<ListBoxSize>('md');

export interface ListBoxProps<T> extends Omit<AriaListBoxProps<T>, 'className'> {
  /** Figma "Variant": `bordered` adds the container surface (bg/primary, border/secondary, padding 4). Use `plain` inside a popover. */
  variant?: ListBoxVariant;
  /** Figma "Size": item height, sm 32, md 40. */
  size?: ListBoxSize;
  /** Shows a spinner instead of the empty state (for async lists). */
  isLoading?: boolean;
  /** Text of the default empty state. */
  emptyLabel?: ReactNode;
  className?: string;
}

/**
 * Figma List Box. `selectionMode` gives Figma "Selection", `selectedKeys` "Selected", `disabledKeys` "State = disabled".
 * Base of Select, Combo Box, Autocomplete, Cascader and Transfer: put `ListBoxItem` / `ListBoxSection` inside.
 */
export function ListBox<T extends object>({
  variant = 'plain',
  size = 'md',
  isLoading,
  emptyLabel: emptyLabelProp,
  renderEmptyState,
  className,
  ...props
}: ListBoxProps<T>) {
  const t = useMessages();
  const emptyLabel = emptyLabelProp === undefined ? t('common.noResults') : emptyLabelProp;
  return (
    <SizeContext.Provider value={size}>
      <AriaListBox
        {...props}
        renderEmptyState={
          renderEmptyState ??
          (() =>
            isLoading ? (
              <div className="flex justify-center p-16">
                <Spinner size="md" />
              </div>
            ) : (
              <EmptyState variant="no-results" size="sm" title={emptyLabel} />
            ))
        }
        className={cx(
          `isolate flex [:where(&)]:max-h-[inherit] flex-col gap-(--row-gap) overflow-auto p-4 scrollbar-inset-4 outline-none ${size === 'sm' ? '[--row-gap:4px]' : '[--row-gap:2px]'}`,
          variant === 'bordered' && 'rounded-(--shape-list-box-container) border border-secondary bg-primary',
          className,
        )}
      />
    </SizeContext.Provider>
  );
}

export interface ListBoxItemProps extends Omit<AriaListBoxItemProps, 'children'> {
  /** The label. Set `textValue` when it is not a plain string. */
  children: ReactNode;
  /** Figma "Description". */
  description?: ReactNode;
  /** Figma "Start icon". */
  startContent?: ReactNode;
}

const row = {
  sm: 'min-h-32 shrink-0 py-4 rounded-(--shape-list-box-item-container-sm)',
  md: 'min-h-40 shrink-0 py-8 rounded-(--shape-list-box-item-container-md)',
};

export function ListBoxItem({ children, description, startContent, className, ...props }: ListBoxItemProps) {
  const size = useContext(SizeContext);
  return (
    <AriaListBoxItem
      {...props}
      textValue={props.textValue ?? (typeof children === 'string' ? children : undefined)}
      className={composeRenderProps(className, (cn, { isDisabled, isSelected }) =>
        cx(
          'flex w-full cursor-default items-center gap-8 px-12 outline-none',
          'transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          'data-focus-visible:focus-ring-inset selected-fill selected-fill-join',
          row[size],
          isDisabled ? '' : 'data-hovered:bg-state-hover data-pressed:bg-state-pressed',
          isSelected && !isDisabled ? 'forced-highlight' : '',
          cn,
        ),
      )}
    >
      {({ selectionMode, isSelected, isHovered, isDisabled }) => (
        <>
          {selectionMode === 'multiple' && (
            <span className="group/cb flex">
              <CheckboxIndicator size="sm" isSelected={isSelected} isHovered={isHovered} isDisabled={isDisabled} />
            </span>
          )}
          {startContent && (
            <span
              aria-hidden
              className={`flex shrink-0 [&_svg]:size-20 ${isDisabled ? 'text-icon-disabled' : 'text-icon-secondary'}`}
            >
              {startContent}
            </span>
          )}
          <span className="flex min-w-0 flex-1 flex-col">
            <Text slot="label" className={`truncate text-p2 ${isDisabled ? 'text-disabled' : 'text-primary'}`}>
              {children}
            </Text>
            {description && (
              <Text
                slot="description"
                className={`text-p3 break-words ${isDisabled ? 'text-disabled' : 'text-secondary'}`}
              >
                {description}
              </Text>
            )}
          </span>
          {selectionMode === 'single' && isSelected && (
            <Check
              aria-hidden
              className={`size-16 shrink-0 ${isDisabled ? 'text-icon-disabled' : 'text-icon-accent'}`}
            />
          )}
        </>
      )}
    </AriaListBoxItem>
  );
}

export interface ListBoxSectionProps<T> extends AriaListBoxSectionProps<T> {
  /** Section heading. */
  title?: ReactNode;
}

/** A group of items with a small heading. */
export function ListBoxSection<T extends object>({ title, children, className, ...props }: ListBoxSectionProps<T>) {
  return (
    <AriaListBoxSection {...props} className={cx('[--row-gap:0px]', className)}>
      {title && <Header className="px-12 pt-8 pb-4 text-c2 break-words text-secondary">{title}</Header>}
      {children as ReactNode}
    </AriaListBoxSection>
  );
}
