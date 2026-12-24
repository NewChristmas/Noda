import { useId, type ReactNode } from 'react';
import { LayoutGroup, MotionConfig, motion } from 'motion/react';
import { Link as AriaLink, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';

export type NavbarVariant = 'desktop' | 'mobile';

export interface NavbarProps {
  /** Figma "Type": desktop bar or mobile top bar. For the mobile bottom bar use `TabBar`. */
  variant?: NavbarVariant;
  /** Accessible name of the `<nav>` landmark (default "Main"). */
  'aria-label'?: string;
  /** desktop: `NavbarBrand`. mobile: the page title. */
  start?: ReactNode;
  /** mobile: the menu button, usually a `DrawerTrigger` with an `IconButton` and a `Drawer` (the button gets `aria-expanded`). */
  menu?: ReactNode;
  /** Figma "Actions": search, notifications, avatar. */
  endContent?: ReactNode;
  /** desktop: `NavbarLink`s. */
  children?: ReactNode;
  className?: string;
}

/** Figma Navbar. Sticky: it stays on screen while the page scrolls. */
export function Navbar({
  variant = 'desktop',
  'aria-label': label,
  start,
  menu,
  endContent,
  children,
  className,
}: NavbarProps) {
  const t = useMessages();
  const group = useId();
  const mobile = variant === 'mobile';
  return (
    <header
      className={`sticky top-0 z-sticky flex items-center border-b border-secondary bg-primary ${mobile ? 'h-56 gap-8 px-12' : 'h-64 gap-32 px-24'} ${className ?? ''}`}
    >
      {mobile && menu}
      {mobile ? (
        <div className="min-w-0 flex-1 truncate text-center text-p1 font-medium text-primary">{start}</div>
      ) : (
        start
      )}
      {!mobile && (
        <nav aria-label={label ?? t('common.main')} className="h-full">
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
      <span
        aria-hidden
        className="grid size-32 place-items-center rounded-(--shape-navbar-logo) bg-accent text-p1 font-medium text-on-color"
      >
        {mark}
      </span>
      {children && <span className="text-p1 font-medium text-primary">{children}</span>}
    </>
  );
  const cls =
    'flex shrink-0 items-center gap-8 rounded-(--shape-navbar-link-container) outline-none data-focus-visible:focus-ring';
  return href ? (
    <AriaLink href={href} className={cls}>
      {inner}
    </AriaLink>
  ) : (
    <div className={cls}>{inner}</div>
  );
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
        className={cx(
          'relative flex h-full cursor-pointer items-center rounded-(--shape-navbar-link-container) px-12 text-p2 outline-none',
          'transition-[color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          'data-focus-visible:focus-ring data-hovered:text-primary',
          isActive ? 'font-medium text-primary' : 'text-secondary',
        )}
      >
        {children}
        {isActive && (
          <motion.span
            layoutId="navbar-active"
            transition={{ type: 'spring', bounce: 0.1, duration: 0.35 }}
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-2 rounded-t-2 bg-accent"
          />
        )}
      </AriaLink>
    </li>
  );
}
