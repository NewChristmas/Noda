import { createContext, useContext, useId, type ReactNode } from 'react';
import { LayoutGroup, MotionConfig, motion, useReducedMotion, type TargetAndTransition } from 'motion/react';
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
  /** desktop: `NavbarLink`s. tab bar: `TabBarItem`s, up to 5. */
  children?: ReactNode;
  /** tab bar only: a floating rounded bar with a shadow that hovers above the page, with larger icons and labels. */
  isFloating?: boolean;
  className?: string;
}

/** Lets `TabBarItem` size itself for the floating bar. */
const FloatingContext = createContext(false);

/** Figma Navbar. Sticky: it stays on screen while the page scrolls. */
export function Navbar({ variant = 'desktop', 'aria-label': label, start, menu, endContent, children, isFloating = false, className }: NavbarProps) {
  const group = useId();
  if (variant === 'tab-bar' && isFloating) {
    // Floats 16 px above the bottom edge, or above the home indicator when the safe area is larger.
    return (
      <nav aria-label={label ?? 'Sections'} className={`sticky bottom-0 z-10 px-16 pt-8 pb-[max(16px,env(safe-area-inset-bottom))] ${className ?? ''}`}>
        <ul className="mx-auto flex max-w-480 rounded-(--shape-tabs-container-pill) border border-secondary bg-overlay p-6 shadow-3">
          <FloatingContext.Provider value>{children}</FloatingContext.Provider>
        </ul>
      </nav>
    );
  }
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

// Selecting a tab makes its icon jump: up 8 px with a stretch, a squash on landing, then rest. Defined once so re-renders don't restart it.
const jump: TargetAndTransition = { y: [0, -8, 0, -2, 0], scaleX: [1, 0.9, 1.1, 0.98, 1], scaleY: [1, 1.12, 0.9, 1.02, 1], transition: { duration: 0.55, times: [0, 0.35, 0.62, 0.82, 1], ease: 'easeOut' } };
const rest: TargetAndTransition = { y: 0, scaleX: 1, scaleY: 1 };
// Reduced motion: no movement, the icon only fades from the outline to the filled one.
const fade: TargetAndTransition = { opacity: [0.4, 1], transition: { duration: 0.2 } };
const still: TargetAndTransition = { opacity: 1 };

/** Figma Tab Bar Item. */
export function TabBarItem({ icon, selectedIcon, isSelected, notification, children, ...props }: TabBarItemProps) {
  const floating = useContext(FloatingContext);
  const reduced = useReducedMotion();
  // initial={false}: the tab that is already selected on load stays still; only a change of selection animates.
  const glyph = (
    <motion.span
      aria-hidden
      initial={false}
      animate={isSelected ? (reduced ? fade : jump) : reduced ? still : rest}
      className="flex origin-bottom"
    >
      {isSelected && selectedIcon ? selectedIcon : icon}
    </motion.span>
  );
  const count = typeof notification === 'number' && notification > 0 ? notification : null;
  const shown = count !== null || notification === true;
  return (
    <li className="flex-1">
      <AriaLink
        {...props}
        aria-current={isSelected ? 'page' : undefined}
        className={[
          'flex cursor-pointer flex-col items-center justify-center outline-none',
          'transition-[color,box-shadow,scale] duration-(--duration-fast) ease-standard motion-reduce:transition-none press-scale data-focus-visible:focus-ring',
          floating ? 'h-64 gap-4 rounded-(--shape-tab-container-pill) text-c1 [&_svg]:size-28' : 'h-56 gap-2 rounded-(--shape-navbar-link-container) text-c2 [&_svg]:size-24',
          isSelected ? 'text-accent' : `text-secondary data-hovered:text-primary ${floating ? 'font-medium' : ''}`,
        ].join(' ')}
      >
        {shown ? <NotificationAnchor notification={<Notification color="danger" size="sm">{count === null ? undefined : count > 99 ? '99+' : count}</Notification>}>{glyph}</NotificationAnchor> : glyph}
        {children}
        {shown && <span className="sr-only">{count === null ? 'new' : `${count} new`}</span>}
      </AriaLink>
    </li>
  );
}
