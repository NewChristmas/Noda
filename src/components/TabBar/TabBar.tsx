import { createContext, useContext, type ReactNode } from 'react';
import { motion, useReducedMotion, type TargetAndTransition } from 'motion/react';
import { Link as AriaLink, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { Notification, NotificationAnchor } from '../Notification/Notification';

export interface TabBarProps {
  /** Accessible name of the `<nav>` landmark (default "Sections"). */
  'aria-label'?: string;
  /** `TabBarItem`s: 3 to 5. */
  children: ReactNode;
  /** Figma "Labels". false shows icons only in a fully rounded bar; the labels stay for screen readers. */
  showLabels?: boolean;
  className?: string;
}

const LabelsContext = createContext(true);

/**
 * Figma Tab Bar. The mobile bottom navigation: a rounded bar with a border and a shadow
 * that floats above the page. Sticky: it stays at the bottom while the page scrolls.
 */
export function TabBar({ 'aria-label': label, children, showLabels = true, className }: TabBarProps) {
  // 16 px from the bottom edge, or the safe area when the home indicator needs more.
  // Fully rounded only with icons alone; with labels the bar is taller and uses the surface radius.
  return (
    <nav aria-label={label ?? 'Sections'} className={`sticky bottom-0 z-10 px-16 pt-8 pb-[max(16px,env(safe-area-inset-bottom))] ${className ?? ''}`}>
      <ul className={`mx-auto flex max-w-480 border border-secondary bg-overlay p-4 shadow-3 ${showLabels ? 'rounded-(--shape-surface-container)' : 'rounded-(--shape-tabs-container-pill)'}`}>
        <LabelsContext.Provider value={showLabels}>{children}</LabelsContext.Provider>
      </ul>
    </nav>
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
  const labels = useContext(LabelsContext);
  const reduced = useReducedMotion();
  // initial={false}: the tab that is already selected on load stays still; only a change of selection animates.
  const glyph = (
    <motion.span aria-hidden initial={false} animate={isSelected ? (reduced ? fade : jump) : reduced ? still : rest} className="flex origin-bottom">
      {isSelected && selectedIcon ? selectedIcon : icon}
    </motion.span>
  );
  const count = typeof notification === 'number' && notification > 0 ? notification : null;
  const shown = count !== null || notification === true;
  return (
    <li className="min-w-0 flex-1">
      <AriaLink
        {...props}
        aria-current={isSelected ? 'page' : undefined}
        className={[
          'flex cursor-pointer flex-col items-center justify-center gap-4 text-c1 outline-none [&_svg]:size-28',
          labels ? 'h-64 rounded-(--shape-navbar-link-container)' : 'h-48 rounded-(--shape-tab-container-pill)',
          'transition-[color,box-shadow,scale] duration-(--duration-fast) ease-standard motion-reduce:transition-none press-scale data-focus-visible:focus-ring',
          isSelected ? 'text-accent' : 'font-medium text-secondary data-hovered:text-primary',
        ].join(' ')}
      >
        {shown ? <NotificationAnchor notification={<Notification color="danger" size="sm">{count === null ? undefined : count > 99 ? '99+' : count}</Notification>}>{glyph}</NotificationAnchor> : glyph}
        <span className={labels ? 'max-w-full truncate' : 'sr-only'}>{children}</span>
        {shown && <span className="sr-only">{count === null ? 'new' : `${count} new`}</span>}
      </AriaLink>
    </li>
  );
}
