import { createContext, useContext, useState, type ReactNode } from 'react';
import { Button as AriaButton, Disclosure, DisclosurePanel, Heading, Link as AriaLink } from 'react-aria-components';
import { CaretDown, SidebarSimple } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { Avatar } from '../Avatar/Avatar';
import { Badge } from '../Badge/Badge';
import { IconButton } from '../IconButton/IconButton';
import { Tooltip } from '../Tooltip/Tooltip';

const Ctx = createContext<{ isCollapsed: boolean; expand?: () => void }>({ isCollapsed: false });

export interface SidebarProps {
  /** Figma "Collapsed": 264 px with labels, or the 72 px icon rail. */
  isCollapsed?: boolean;
  /** Shows the collapse / expand button in the header. */
  onCollapsedChange?: (isCollapsed: boolean) => void;
  /** Accessible name of the `<nav>` landmark. */
  'aria-label'?: string;
  /** Logo mark, e.g. a letter or an icon. */
  logo?: ReactNode;
  /** Product name; hidden in the rail. */
  brand?: ReactNode;
  /** `NavItem`s and `SidebarGroup`s. */
  children?: ReactNode;
  /** Bottom `NavItem`s such as Settings and Help. */
  footer?: ReactNode;
  /** `SidebarProfile`, below a divider. */
  profile?: ReactNode;
  className?: string;
}

/** Figma Sidebar: app navigation on the left. It collapses to an icon rail whose items show their labels in tooltips. */
export function Sidebar({
  isCollapsed = false,
  onCollapsedChange,
  'aria-label': labelProp,
  logo,
  brand,
  children,
  footer,
  profile,
  className,
}: SidebarProps) {
  const t = useMessages();
  const label = labelProp ?? t('common.main');
  return (
    <Ctx.Provider value={{ isCollapsed, expand: onCollapsedChange && (() => onCollapsedChange(false)) }}>
      <nav
        aria-label={label}
        data-collapsed={isCollapsed || undefined}
        className={`flex h-full shrink-0 flex-col gap-8 border-r border-secondary bg-primary p-16 transition-[width] duration-(--duration-medium) ease-standard motion-reduce:transition-none ${isCollapsed ? 'w-72' : 'w-264'} ${className ?? ''}`}
      >
        <div className={`flex pb-8 ${isCollapsed ? 'flex-col items-center gap-8' : 'items-center gap-8'}`}>
          {logo && (
            <span
              aria-hidden
              className="grid size-32 shrink-0 place-items-center rounded-(--shape-sidebar-logo) bg-accent text-p1 font-medium text-on-color"
            >
              {logo}
            </span>
          )}
          {!isCollapsed && <span className="min-w-0 flex-1 truncate text-p1 font-medium text-primary">{brand}</span>}
          {onCollapsedChange && (
            <IconButton
              variant="ghost"
              size="sm"
              aria-label={t(isCollapsed ? 'sidebar.expand' : 'sidebar.collapse')}
              aria-expanded={!isCollapsed}
              icon={<SidebarSimple />}
              onPress={() => onCollapsedChange(!isCollapsed)}
            />
          )}
        </div>
        <ul className="-me-16 flex min-h-0 flex-1 flex-col gap-2 overflow-x-hidden overflow-y-auto scrollbar-inset-16 [--scrollbar-corner:0px]">
          {children}
        </ul>
        {footer && <ul className="flex flex-col gap-2">{footer}</ul>}
        {profile && <div className="border-t border-secondary pt-8">{profile}</div>}
      </nav>
    </Ctx.Provider>
  );
}

export type NavItemLevel = 1 | 2 | 'rail';

export interface NavItemProps {
  /** Figma "Nav Item Level": 1, 2 (nested, no icon) or rail. Inside a collapsed `Sidebar` it is always `rail`. */
  level?: NavItemLevel;
  /** Figma "Label". Also the accessible name and tooltip in the rail. */
  label: string;
  /** Figma "Icon": level 1 and rail. */
  icon?: ReactNode;
  /** Figma "Badge": a count or short text; announced as "N new". */
  badge?: ReactNode;
  href: string;
  /** Figma "State = selected": the current page. Sets `aria-current="page"`. */
  isSelected?: boolean;
  isDisabled?: boolean;
}

const base =
  'relative flex cursor-pointer items-center rounded-(--shape-nav-item-container) text-p2 outline-none transition-[background-color,color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none data-focus-visible:focus-ring';
const size = { 1: 'h-40 gap-12 pr-8 pl-12', 2: 'h-36 gap-12 pr-8 pl-44', rail: 'size-40 justify-center' };

const bubble = (badge: ReactNode, cls = '') => (
  <Badge variant="solid" color="danger" size="sm" className={`h-16! rounded-full! ${cls}`}>
    {badge}
  </Badge>
);

/** Figma Nav Item: a link. Put it in `Sidebar` or `SidebarGroup`. */
export function NavItem({ level = 1, label, icon, badge, href, isSelected, isDisabled }: NavItemProps) {
  const t = useMessages();
  const rail = useContext(Ctx).isCollapsed ? 'rail' : level;
  const unread =
    typeof badge === 'string' || typeof badge === 'number' ? t('common.newCount', { count: badge }) : t('common.new');
  const link = (
    <AriaLink
      href={href}
      isDisabled={isDisabled}
      aria-current={isSelected ? 'page' : undefined}
      aria-label={rail === 'rail' && badge != null ? `${label}, ${unread}` : rail === 'rail' ? label : undefined}
      className={`${base} ${size[rail]} ${
        isDisabled
          ? 'cursor-default text-disabled'
          : isSelected
            ? 'bg-fill-selected forced-highlight font-medium text-primary'
            : 'text-primary data-hovered:state-hover data-pressed:state-pressed'
      } ${rail === 'rail' ? 'flex' : 'w-full'}`}
    >
      {rail !== 2 && icon && (
        <span
          aria-hidden
          className={`shrink-0 [&_svg]:size-20 ${isDisabled ? 'text-icon-disabled' : isSelected ? 'text-icon-accent' : 'text-icon-secondary'}`}
        >
          {icon}
        </span>
      )}
      {rail !== 'rail' && <span className="min-w-0 flex-1 truncate">{label}</span>}
      {badge != null &&
        (rail === 'rail' ? (
          bubble(badge, 'absolute top-0 right-0')
        ) : (
          <>
            {bubble(badge)}
            <span className="sr-only">, {unread}</span>
          </>
        ))}
    </AriaLink>
  );
  return (
    <li>
      {rail === 'rail' ? (
        <Tooltip content={label} placement="right">
          <span className="flex">{link}</span>
        </Tooltip>
      ) : (
        link
      )}
    </li>
  );
}

export interface SidebarGroupProps {
  /** Label of the group trigger. */
  label: string;
  icon?: ReactNode;
  badge?: ReactNode;
  /** The group contains the current page: it starts expanded and is highlighted in the rail. */
  isSelected?: boolean;
  /** Figma "Chevron": `isExpanded` (controlled) / `defaultExpanded`. */
  isExpanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (isExpanded: boolean) => void;
  /** Level 2 `NavItem`s. */
  children?: ReactNode;
}

/** A collapsible group of level 2 items. In the rail it is one icon that expands the sidebar. */
export function SidebarGroup({
  label,
  icon,
  badge,
  isSelected,
  isExpanded,
  defaultExpanded,
  onExpandedChange,
  children,
}: SidebarGroupProps) {
  const { isCollapsed, expand } = useContext(Ctx);
  const [open, setOpen] = useState(defaultExpanded ?? !!isSelected);
  if (isCollapsed) {
    return (
      <li>
        <Tooltip content={label} placement="right">
          <span className="flex">
            <AriaButton
              aria-label={label}
              onPress={expand}
              className={`${base} ${size.rail} ${isSelected ? 'bg-fill-selected forced-highlight text-icon-accent' : 'text-icon-secondary data-hovered:state-hover data-pressed:state-pressed'} [&_svg]:size-20`}
            >
              {icon}
            </AriaButton>
          </span>
        </Tooltip>
      </li>
    );
  }
  return (
    <li>
      <Disclosure isExpanded={isExpanded ?? open} onExpandedChange={onExpandedChange ?? setOpen} className="group">
        <Heading level={3}>
          <AriaButton
            slot="trigger"
            className={`${base} ${size[1]} w-full text-left text-primary data-hovered:state-hover data-pressed:state-pressed`}
          >
            {icon && (
              <span aria-hidden className="shrink-0 text-icon-secondary [&_svg]:size-20">
                {icon}
              </span>
            )}
            <span className="min-w-0 flex-1 truncate">{label}</span>
            {badge != null && bubble(badge)}
            <CaretDown
              aria-hidden
              className="size-16 shrink-0 text-icon-secondary transition-transform duration-(--duration-fast) ease-standard group-data-expanded:rotate-180 motion-reduce:transition-none"
            />
          </AriaButton>
        </Heading>
        <DisclosurePanel className="h-(--disclosure-panel-height) overflow-hidden transition-[height] duration-(--duration-medium) ease-standard motion-reduce:transition-none">
          <ul className="flex flex-col gap-2 pt-2">{children}</ul>
        </DisclosurePanel>
      </Disclosure>
    </li>
  );
}

export interface SidebarProfileProps {
  name: string;
  email?: string;
}

/** Figma Profile: avatar with name and email; only the avatar shows in the rail. */
export function SidebarProfile({ name, email }: SidebarProfileProps) {
  const { isCollapsed } = useContext(Ctx);
  return (
    <div className={`flex items-center gap-12 p-4 ${isCollapsed ? 'justify-center' : ''}`}>
      <Avatar name={name} size={32} color="blue" />
      {!isCollapsed && (
        <div className="min-w-0">
          <div className="truncate text-p2 font-medium text-primary">{name}</div>
          {email && <div className="truncate text-p3 text-secondary">{email}</div>}
        </div>
      )}
    </div>
  );
}
