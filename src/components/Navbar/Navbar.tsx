import { useId, type ReactNode } from 'react';
import { LayoutGroup, MotionConfig, motion } from 'motion/react';
import { Link as AriaLink, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { Notification, NotificationAnchor } from '../Notification/Notification';

export type NavbarVariant = 'desktop' | 'mobile' | 'tab-bar';

export interface NavbarProps {
  /** Figma "Type": desktop bar, mobile top bar or mobile tab bar. */
  variant?: NavbarVariant;
  /** Accessible name of the `<nav>` landmark (default "Main"; "Sections" for the tab bar). */
  'aria-label'?: string;
  /** desktop: `NavbarBrand`. mobile: the page title. */
  start?: ReactNode;
  /** mobile: the menu button, usually a `DrawerTrigger` with an `IconButton` and a `Drawer` (the button gets `aria-expanded`). */
  menu?: ReactNode;
  /** Figma "Actions": search, notifications, avatar. */
  endContent?: ReactNode;
  /** desktop: `NavbarLink`s. tab bar: `TabBarItem`s. */
  children?: ReactNode;
  className?: string;
}

/** Figma Navbar. Sticky: it stays on screen while the page scrolls. */
export function Navbar({ variant = 'desktop', 'aria-label': label, start, menu, endContent, children, className }: NavbarProps) {
  const group = useId();
  if (variant === 'tab-bar') {
    return (
      <nav aria-label={label ?? 'Sections'} className={`sticky bottom-0 z-10 border-t border-secondary bg-primary pt-4 pb-20 ${className ?? ''}`}>
        <ul className="flex">{children}</ul>
      </nav>
    );
  }
  const mobile = variant === 'mobile';
  return (
    <header className={`sticky top-0 z-10 flex items-center border-b border-secondary bg-primary ${mobile ? 'h-56 gap-8 px-12' : 'h-64 gap-32 px-24'} ${className ?? ''}`}>
      {mobile && menu}
      {mobile ? <div className="min-w-0 flex-1 truncate text-center text-p1 font-medium text-primary">{start}</div> : start}
      {!mobile && (
        <nav aria-label={label ?? 'Main'} className="h-full">
          {/* The active underline slides from link to link when the page changes. */}
          <MotionConfig reducedMotion="user">
            <LayoutGroup id={group}>
              <ul className="flex h-full">{children}</ul>
            </LayoutGroup>
          </MotionConfig>
        </nav>
      )}
      {endContent && <div className={`flex items-center gap-12 ${mobile ? '' : 'ml-auto'}`}>{endContent}</div>}
    </header>
  );
}

/** Logo mark and product name. */
export function NavbarBrand({ mark, children, href }: { mark: ReactNode; children?: ReactNode; href?: string }) {
  const inner = (
    <>
      <span aria-hidden className="grid size-32 place-items-center rounded-(--shape-navbar-logo) bg-accent text-p1 font-medium text-on-color">{mark}</span>
      {children && <span className="text-p1 font-medium text-primary">{children}</span>}
    </>
  );
  const cls = 'flex shrink-0 items-center gap-8 rounded-(--shape-navbar-link-container) outline-none data-focus-visible:focus-ring';
  return href ? <AriaLink href={href} className={cls}>{inner}</AriaLink> : <div className={cls}>{inner}</div>;
}

export interface NavbarLinkProps extends Omit<AriaLinkProps, 'children' | 'className'> {
  /** Figma "State = selected": the current page. Sets `aria-current="page"`. */
  isActive?: boolean;
  children?: ReactNode;
}

/** Figma Navbar Link. */
export function NavbarLink({ isActive, children, ...props }: NavbarLinkProps) {
  return (
    <li className="h-full">
      <AriaLink
        {...props}
        aria-current={isActive ? 'page' : undefined}
        className={
          [
            'relative flex h-full cursor-pointer items-center rounded-(--shape-navbar-link-container) px-12 text-p2 outline-none',
            'transition-[color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
            'data-focus-visible:focus-ring data-hovered:text-primary',
            isActive ? 'font-medium text-primary' : 'text-secondary',
          ].join(' ')
        }
      >
        {children}
        {isActive && <motion.span layoutId="navbar-active" transition={{ type: 'spring', bounce: 0.1, duration: 0.35 }} aria-hidden className="absolute inset-x-0 bottom-0 h-2 rounded-t-2 bg-accent" />}
      </AriaLink>
    </li>
  );
}

export interface TabBarItemProps extends Omit<AriaLinkProps, 'children' | 'className'> {
  /** Figma "Icon": use a Regular icon. */
  icon: ReactNode;
  /** Figma "Icon (Fill when selected)". Falls back to `icon`. */
  selectedIcon?: ReactNode;
  /** Figma "Selected". Sets `aria-current="page"`. */
  isSelected?: boolean;
  /** Figma "Label". */
  children: ReactNode;
  /** Unread mark on the icon: a number shows a count (99+ above 99), `true` a dot. Screen readers hear “Label N new”. */
  notification?: number | boolean;
}

/** Figma Tab Bar Item. */
export function TabBarItem({ icon, selectedIcon, isSelected, notification, children, ...props }: TabBarItemProps) {
  // Selecting a tab pops its (filled) icon.
  const glyph = <span key={isSelected ? 'on' : 'off'} aria-hidden className={`flex ${isSelected ? 'enter-pop' : ''}`}>{isSelected && selectedIcon ? selectedIcon : icon}</span>;
  const count = typeof notification === 'number' && notification > 0 ? notification : null;
  const shown = count !== null || notification === true;
  return (
    <li className="flex-1">
      <AriaLink
        {...props}
        aria-current={isSelected ? 'page' : undefined}
        className={`flex h-56 cursor-pointer flex-col items-center justify-center gap-2 rounded-(--shape-navbar-link-container) text-c2 outline-none transition-[color,box-shadow,scale] duration-(--duration-fast) ease-standard motion-reduce:transition-none press-scale data-focus-visible:focus-ring [&_svg]:size-24 ${isSelected ? 'text-accent' : 'text-secondary data-hovered:text-primary'}`}
      >
        {shown ? <NotificationAnchor notification={<Notification color="danger" size="sm">{count === null ? undefined : count > 99 ? '99+' : count}</Notification>}>{glyph}</NotificationAnchor> : glyph}
        {children}
        {shown && <span className="sr-only">{count === null ? 'new' : `${count} new`}</span>}
      </AriaLink>
    </li>
  );
}
