import { createContext, useContext, type ReactNode } from 'react';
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
  // Frosted surface: bg/overlay at 72 % with a strong blur, so the page shows through only as soft colour.
  // Without backdrop-filter support the bar stays solid bg/overlay.
  return (
    <nav aria-label={label ?? 'Sections'} className={`sticky bottom-0 z-10 px-16 pt-8 pb-[max(16px,env(safe-area-inset-bottom))] ${className ?? ''}`}>
      <ul className={`mx-auto flex max-w-480 border border-secondary bg-overlay p-4 shadow-3 supports-backdrop-filter:bg-[color-mix(in_srgb,var(--background-color-overlay)_72%,transparent)] supports-backdrop-filter:backdrop-blur-xl supports-backdrop-filter:backdrop-saturate-150 ${showLabels ? 'rounded-(--shape-surface-container)' : 'rounded-(--shape-tabs-container-pill)'}`}>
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

/** Figma Tab Bar Item. */
export function TabBarItem({ icon, selectedIcon, isSelected, notification, children, ...props }: TabBarItemProps) {
  const labels = useContext(LabelsContext);
  const glyph = <span aria-hidden className="flex">{isSelected && selectedIcon ? selectedIcon : icon}</span>;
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
          'transition-[color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none data-focus-visible:focus-ring',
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
