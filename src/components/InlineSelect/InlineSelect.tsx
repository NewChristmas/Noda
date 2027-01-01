import type { ReactNode } from 'react';
import {
  Button as AriaButton,
  Select as AriaSelect,
  SelectValue,
  type Placement,
  type SelectProps as AriaSelectProps,
} from 'react-aria-components';
import { CaretUpDown } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { ListBox, type ListBoxProps } from '../ListBox/ListBox';
import { PopoverSurface } from '../Popover/Popover';
import { cx } from '../../utils/cx';

export interface InlineSelectProps<T extends object, M extends 'single' | 'multiple' = 'single'>
  extends Omit<AriaSelectProps<T, M>, 'children' | 'className' | 'items'> {
  /** Figma "Start" = avatar or icon, shown before the value. */
  startContent?: ReactNode;
  /** Figma "Indicator" swap; defaults to caret-up-down. */
  indicator?: ReactNode;
  /** Figma "Placement". */
  placement?: Extract<Placement, 'bottom end' | 'bottom start' | 'top end' | 'top start'>;
  /** Required without a visible label. */
  'aria-label'?: string;
  items?: Iterable<T>;
  /** `ListBoxItem`s / `ListBoxSection`s, or a function of an item when `items` is set. */
  children: ReactNode | ((item: T) => ReactNode);
  listBoxProps?: Pick<ListBoxProps<T>, 'isLoading' | 'emptyLabel' | 'renderEmptyState'>;
  className?: string;
}

/**
 * Figma Inline Select: a ghost select for headers, breadcrumbs and sentences. `isOpen` gives Figma "Open",
 * `selectionMode` "Selection". Multiple selection shows "First, Second +N".
 */
export function InlineSelect<T extends object, M extends 'single' | 'multiple' = 'single'>({
  startContent,
  indicator,
  placement = 'bottom end',
  items,
  children,
  listBoxProps,
  className,
  ...props
}: InlineSelectProps<T, M>) {
  const t = useMessages();
  return (
    <AriaSelect
      {...(props as AriaSelectProps<T, M>)}
      className={`inline-flex max-w-full self-start ${className ?? ''}`}
    >
      <AriaButton
        className={cx(
          'group hit-area inline-flex min-w-0 max-w-full cursor-default items-center gap-4 rounded-(--shape-inline-select-trigger-container) px-4 py-2 text-p2 font-medium text-secondary outline-none',
          'transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          'data-hovered:bg-state-hover data-hovered:text-primary data-pressed:bg-state-pressed data-focus-visible:focus-ring data-focus-visible:text-primary',
          'data-pressed:text-primary data-open:bg-state-hover data-open:text-primary data-disabled:bg-transparent data-disabled:text-disabled',
        )}
      >
        {startContent && (
          <span aria-hidden className="flex shrink-0 [&_svg]:size-20">
            {startContent}
          </span>
        )}
        <SelectValue className="max-w-192 min-w-0 truncate [&_[slot=description]]:hidden">
          {({ isPlaceholder, state, defaultChildren }) => {
            if (isPlaceholder || props.selectionMode !== 'multiple') return defaultChildren;
            const names = [...state.selectionManager.selectedKeys].map(
              (k) => state.collection.getItem(k)?.textValue ?? String(k),
            );
            return names.length > 1 ? `${names[0]} +${names.length - 1}` : names[0];
          }}
        </SelectValue>
        <span
          aria-hidden
          className="flex shrink-0 text-icon-tertiary group-data-disabled:text-icon-disabled group-data-hovered:text-icon-primary group-data-open:text-icon-primary [&_svg]:size-12"
        >
          {indicator ?? <CaretUpDown />}
        </span>
      </AriaButton>
      <PopoverSurface
        placement={placement}
        offset={8}
        showArrow={false}
        className="min-w-(--trigger-width) overflow-hidden bg-overlay! rounded-(--shape-inline-select-popover-container)! [--radius-outer:var(--shape-inline-select-popover-container)] [--pad:4px] [&_[role=option]]:nested-radius"
      >
        <ListBox aria-label={props['aria-label'] ?? t('common.options')} items={items} size="sm" {...listBoxProps}>
          {children}
        </ListBox>
      </PopoverSurface>
    </AriaSelect>
  );
}
