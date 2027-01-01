import { createContext, useContext, type ReactNode } from 'react';
import {
  Header,
  Keyboard,
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuSection as AriaMenuSection,
  MenuTrigger,
  SubmenuTrigger,
  Text,
  composeRenderProps,
  type MenuItemProps as AriaMenuItemProps,
  type MenuProps as AriaMenuProps,
  type MenuSectionProps as AriaMenuSectionProps,
} from 'react-aria-components';
import { Check, CaretRight } from 'lucevias';
import { CheckboxIndicator } from '../Checkbox/Checkbox';
import { PopoverSurface, type PopoverSurfaceProps } from '../Popover/Popover';
import { Separator } from '../Separator/Separator';
import { cx } from '../../utils/cx';

export { MenuTrigger };

export type MenuSize = 'sm' | 'md';
export type MenuItemColor = 'default' | 'danger';

const SizeContext = createContext<MenuSize>('md');

export interface MenuProps<T> extends AriaMenuProps<T> {
  /** Figma "Size": item height, sm 32, md 40. */
  size?: MenuSize;
}

/** The list of actions or choices. Put it in a `MenuPopover`. `selectionMode` and `selectedKeys` give Figma "Selection" and "Selected". */
export function Menu<T extends object>({ size = 'md', className, ...props }: MenuProps<T>) {
  return (
    <SizeContext.Provider value={size}>
      <AriaMenu
        {...props}
        className={composeRenderProps(
          className,
          (cn) => `max-h-[inherit] min-w-240 overflow-auto p-4 scrollbar-inset-4 outline-none ${cn}`,
        )}
      />
    </SizeContext.Provider>
  );
}

/** The popover around a `Menu`: shared surface, menu shape token, no arrow. */
export function MenuPopover({ className, ...props }: PopoverSurfaceProps) {
  return (
    <PopoverSurface
      showArrow={false}
      {...props}
      className={composeRenderProps(className, (cn) => `overflow-hidden rounded-(--shape-menu-container)! ${cn}`)}
    />
  );
}

export interface MenuItemProps extends Omit<AriaMenuItemProps, 'children'> {
  /** The label. */
  children: ReactNode;
  /** Figma "Variant": `danger` for destructive actions. */
  color?: MenuItemColor;
  /** Figma "Description". */
  description?: ReactNode;
  /** Figma "Start icon". */
  startContent?: ReactNode;
  /** Figma "Shortcut", for example "⌘C". */
  shortcut?: ReactNode;
}

const height = { sm: 'min-h-32 py-6', md: 'min-h-40 py-8' };

export function MenuItem({
  children,
  color = 'default',
  description,
  startContent,
  shortcut,
  className,
  ...props
}: MenuItemProps) {
  const size = useContext(SizeContext);
  const danger = color === 'danger';
  return (
    <AriaMenuItem
      {...props}
      className={composeRenderProps(className, (cn, { isDisabled }) =>
        cx(
          'flex w-full cursor-default items-center gap-8 rounded-(--shape-menu-item-container) px-12 outline-none',
          'transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          height[size],
          isDisabled
            ? ''
            : danger
              ? 'data-focused:bg-status-danger-subtle data-focused:forced-highlight data-pressed:bg-status-danger-subtle'
              : 'data-focused:bg-state-hover data-focused:forced-highlight data-pressed:bg-state-pressed',
          cn,
        ),
      )}
    >
      {({ selectionMode, isSelected, isFocused, isDisabled, hasSubmenu }) => {
        const label = isDisabled
          ? 'text-disabled'
          : danger
            ? 'text-status-danger'
            : selectionMode === 'single' && isSelected
              ? 'text-accent'
              : 'text-primary';
        const meta = isDisabled ? 'text-disabled' : 'text-secondary';
        return (
          <>
            {selectionMode === 'multiple' && (
              <span className="group/cb flex">
                <CheckboxIndicator size="sm" isSelected={isSelected} isHovered={isFocused} isDisabled={isDisabled} />
              </span>
            )}
            {startContent && (
              <span
                aria-hidden
                className={`flex shrink-0 [&_svg]:size-20 ${isDisabled ? 'text-icon-disabled' : danger ? 'text-icon-status-danger' : 'text-icon-secondary'}`}
              >
                {startContent}
              </span>
            )}
            <span className="flex min-w-0 flex-1 flex-col">
              <Text slot="label" className={`truncate text-p2 ${label}`}>
                {children}
              </Text>
              {description && (
                <Text slot="description" className={`text-p3 break-words ${meta}`}>
                  {description}
                </Text>
              )}
            </span>
            {shortcut && <Keyboard className={`shrink-0 font-body text-p3 ${meta}`}>{shortcut}</Keyboard>}
            {selectionMode === 'single' && isSelected && (
              <Check
                aria-hidden
                className={`size-16 shrink-0 ${isDisabled ? 'text-icon-disabled' : 'text-icon-accent'}`}
              />
            )}
            {hasSubmenu && (
              <CaretRight
                aria-hidden
                className={`size-16 shrink-0 ${isDisabled ? 'text-icon-disabled' : 'text-icon-secondary'}`}
              />
            )}
          </>
        );
      }}
    </AriaMenuItem>
  );
}

export interface MenuSectionProps<T> extends AriaMenuSectionProps<T> {
  /** Figma "Title". */
  title?: ReactNode;
}

/** A group of items with a small heading. */
export function MenuSection<T extends object>({ title, children, ...props }: MenuSectionProps<T>) {
  return (
    <AriaMenuSection {...props}>
      {title && <Header className="px-12 pt-8 pb-4 text-c2 break-words text-secondary">{title}</Header>}
      {children as ReactNode}
    </AriaMenuSection>
  );
}

export function MenuSeparator() {
  return <Separator variant="secondary" className="my-4" />;
}

export interface MenuSubmenuProps extends Omit<MenuItemProps, 'children'> {
  /** The label of the item that opens the submenu. */
  label: ReactNode;
  /** The submenu items. */
  children: ReactNode;
}

/** An item that opens a nested menu to its right. Keep it to one level. */
export function MenuSubmenu({ label, children, ...props }: MenuSubmenuProps) {
  const size = useContext(SizeContext);
  return (
    <SubmenuTrigger>
      <MenuItem {...props}>{label}</MenuItem>
      <MenuPopover placement="right top" offset={4} crossOffset={-4}>
        <Menu size={size}>{children}</Menu>
      </MenuPopover>
    </SubmenuTrigger>
  );
}
