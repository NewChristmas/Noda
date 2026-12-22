import type { ReactNode } from 'react';
import {
  GridList,
  GridListItem,
  Text,
  composeRenderProps,
  type GridListItemProps,
  type GridListProps,
} from 'react-aria-components';
import { DotsThree } from 'lucevias';
import { Checkbox } from '../Checkbox/Checkbox';
import { IconButton, type IconButtonProps } from '../IconButton/IconButton';
import { RadioIndicator } from '../Radio/Radio';
import { cx } from '../../utils/cx';

export type ListViewVariant = 'default' | 'secondary';

export interface ListViewProps<T> extends Omit<GridListProps<T>, 'className' | 'selectionBehavior'> {
  /** Figma "Variant": `default` is a bordered card, `secondary` sits on a tinted surface. */
  variant?: ListViewVariant;
  className?: string;
}

/**
 * Figma List View. `selectionMode` gives "Selection" (none shows no control, single a radio, multiple a checkbox),
 * `selectedKeys` "Selected" and `disabledKeys` "State = disabled". Put `ListView.Item` inside.
 */
export function ListView<T extends object>({ variant = 'default', className = '', ...props }: ListViewProps<T>) {
  return (
    <GridList
      {...props}
      selectionBehavior="toggle"
      className={`flex flex-col p-4 outline-none ${
        variant === 'default'
          ? 'rounded-(--shape-list-view-container) border border-secondary bg-primary'
          : 'rounded-(--shape-list-view-container) bg-secondary'
      } ${className}`}
    />
  );
}

export type ListViewItemProps = Omit<GridListItemProps, 'children' | 'className'> & {
  /** `ListView.Icon`, `ListView.Title`, `ListView.Description` and `ListView.Action`. */
  children: ReactNode;
  className?: string;
};

function Item({ className = '', children, ...props }: ListViewItemProps) {
  return (
    <GridListItem
      {...props}
      textValue={props.textValue ?? (typeof children === 'string' ? children : undefined)}
      className={composeRenderProps(className, (cn, { isDisabled, isSelected }) =>
        cx(
          'group relative grid cursor-default grid-cols-[auto_auto_1fr_auto] items-center gap-x-12 rounded-(--shape-list-view-item-container) px-12 py-8 outline-none',
          'after:pointer-events-none after:absolute after:inset-x-12 after:bottom-0 after:h-px after:bg-(--border-color-secondary) last:after:hidden data-selected:after:hidden has-[+[data-selected]]:after:hidden',
          'transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          'data-focus-visible:shadow-[inset_0_0_0_2px_var(--border-color-focus)]',
          isDisabled ? '' : 'data-hovered:bg-state-hover data-pressed:bg-state-pressed',
          isSelected && !isDisabled ? 'bg-state-selected' : '',
          cn,
        ),
      )}
    >
      {({ selectionMode, isSelected, isHovered, isDisabled }) => (
        <>
          {selectionMode === 'multiple' && (
            <span className="col-start-1 row-span-2 row-start-1 flex">
              <Checkbox slot="selection" size="sm" />
            </span>
          )}
          {selectionMode === 'single' && (
            <span aria-hidden className="group/radio col-start-1 row-span-2 row-start-1 flex">
              <RadioIndicator size="sm" isSelected={isSelected} isHovered={isHovered} isDisabled={isDisabled} />
            </span>
          )}
          {children}
        </>
      )}
    </GridListItem>
  );
}

/** Figma "Icon": the leading glyph. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <span aria-hidden className="col-start-2 row-span-2 row-start-1 flex text-icon-secondary [&_svg]:size-20">
      {children}
    </span>
  );
}

/** Figma "Title". */
function Title({ children }: { children: ReactNode }) {
  return (
    <span className="col-start-3 row-start-1 truncate text-p2 font-medium text-primary group-data-disabled:text-disabled">
      {children}
    </span>
  );
}

/** Figma "Description". */
function Description({ children }: { children: ReactNode }) {
  return (
    <Text
      slot="description"
      className="col-start-3 row-start-2 truncate text-p3 text-secondary group-data-disabled:text-disabled"
    >
      {children}
    </Text>
  );
}

/** Figma "Action": one row action, an icon button (ghost, sm) that usually opens a menu. */
function Action({
  icon = <DotsThree />,
  ...props
}: Partial<Pick<IconButtonProps, 'icon'>> & Omit<IconButtonProps, 'icon' | 'variant' | 'size'>) {
  return (
    <span className="col-start-4 row-span-2 row-start-1 ms-12 flex">
      <IconButton {...props} icon={icon} variant="ghost" size="sm" />
    </span>
  );
}

ListView.Item = Item;
ListView.Icon = Icon;
ListView.Title = Title;
ListView.Description = Description;
ListView.Action = Action;
