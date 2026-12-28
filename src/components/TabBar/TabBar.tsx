import { createContext, useContext, type ReactNode } from 'react';
import { Link as AriaLink, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { Notification, NotificationAnchor } from '../Notification/Notification';
import { useBottomBar } from '../../utils/bottomBar';
import { cx } from '../../utils/cx';

export interface TabBarProps {
  /** Accessible name of the `<nav>` landmark (default "Sections"). */
  'aria-label'?: string;
  /** `TabBarItem`s: 3 to 5. */
  children: ReactNode;
  /** Figma "Labels". false shows icons only in a lower bar; the labels stay for screen readers. */
  showLabels?: boolean;
  className?: string;
}

const LabelsContext = createContext(true);

/**
 * Figma Tab Bar. The mobile bottom navigation: a rounded bar with a border and a shadow
 * that floats above the page. Sticky: it stays at the bottom while the page scrolls.
 */
export function TabBar({ 'aria-label': label, children, showLabels = true, className }: TabBarProps) {
  const t = useMessages();
  const bar = useBottomBar<HTMLElement>();
  // 16 px from the bottom edge, or the safe area when the home indicator needs more.
  // Fully rounded, with labels and without.
  // Frosted surface: bg/overlay at 72 % with a strong blur, so the page shows through only as soft colour.
  // Without backdrop-filter support the bar stays solid bg/overlay.
  // The selected tab sits on a fill, as in a segmented control; it is fully rounded too, so its corners follow the bar.
  return (
    <nav
      ref={bar}
      aria-label={label ?? t('tabBar.label')}
      className={`sticky bottom-0 z-sticky px-16 pt-8 pb-[max(16px,env(safe-area-inset-bottom))] ${className ?? ''}`}
    >
      <ul className="mx-auto flex max-w-480 rounded-(--shape-tabs-container-pill) border border-secondary bg-overlay p-4 shadow-3 supports-backdrop-filter:bg-[color-mix(in_srgb,var(--background-color-overlay)_72%,transparent)] supports-backdrop-filter:backdrop-blur-xl supports-backdrop-filter:backdrop-saturate-150">
        <LabelsContext.Provider value={showLabels}>{children}</LabelsContext.Provider>
      </ul>
    </nav>
  );
}

export interface TabBarItemProps extends Omit<AriaLinkProps, 'children' | 'className'> {
  /** Figma "Icon": a Regular icon. The selected tab keeps the same icon and only changes colour. */
  icon: ReactNode;
  /** Figma "Selected". Sets `aria-current="page"`. */
  isSelected?: boolean;
  /** Figma "Label". */
  children: ReactNode;
  /** Unread mark on the icon: a number shows a count (99+ above 99), `true` a dot. Screen readers hear “Label N new”. */
  notification?: number | boolean;
}

/** Figma Tab Bar Item. */
export function TabBarItem({ icon, isSelected, notification, children, ...props }: TabBarItemProps) {
  const t = useMessages();
  const labels = useContext(LabelsContext);
  const glyph = (
    <span aria-hidden className="flex">
      {icon}
    </span>
  );
  const count = typeof notification === 'number' && notification > 0 ? notification : null;
  const shown = count !== null || notification === true;
  return (
    <li className="min-w-0 flex-1">
      <AriaLink
        {...props}
        aria-current={isSelected ? 'page' : undefined}
        className={cx(
          'flex cursor-pointer flex-col items-center justify-center rounded-(--shape-tab-container-pill) outline-none [&_svg]:size-24',
          labels ? 'h-52 gap-2 px-2 text-c3' : 'h-48',
          'transition-[color,background-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none data-focus-visible:focus-ring',
          isSelected
            ? 'bg-accent-muted forced-highlight font-medium text-primary'
            : 'font-medium text-secondary data-hovered:bg-state-hover data-hovered:text-primary',
        )}
      >
        {shown ? (
          <NotificationAnchor
            notification={
              <Notification color="danger" size="sm">
                {count === null ? undefined : count > 99 ? '99+' : count}
              </Notification>
            }
          >
            {glyph}
          </NotificationAnchor>
        ) : (
          glyph
        )}
        <span className={labels ? 'max-w-full truncate' : 'sr-only'}>{children}</span>
        {shown && <span className="sr-only">{count === null ? t('common.new') : t('common.newCount', { count })}</span>}
      </AriaLink>
    </li>
  );
}
