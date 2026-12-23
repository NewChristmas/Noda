import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './HomeHeader.css';

export type HomeHeaderGlow = 'neutral' | 'success' | 'info' | 'danger';

export interface HomeHeaderProps extends HTMLAttributes<HTMLElement> {
  /** Colour of the light at the bottom edge. It changes smoothly, so it can follow the balance. */
  glow?: HomeHeaderGlow;
  /** Any CSS colour instead of `glow`, for example the brand colour. */
  glowColor?: string;
  /** Start of the top row: the Avatar of the person, usually inside an Icon Button that opens the profile. */
  startContent?: ReactNode;
  /** A Search Field. It takes the free width of the top row, up to 360 px. */
  search?: ReactNode;
  /** End of the top row: one or two Icon Buttons. */
  actions?: ReactNode;
  /** Usually a `plain` Balance Card with Quick Actions inside. */
  children?: ReactNode;
}

const glows: Record<HomeHeaderGlow, string> = {
  neutral: 'text-(--noda-neutral-300) dark:text-(--noda-neutral-500)',
  success: 'text-(--noda-green-300) dark:text-(--noda-green-400)',
  info: 'text-(--noda-blue-300) dark:text-(--noda-blue-400)',
  danger: 'text-(--noda-red-300) dark:text-(--noda-red-400)',
};

// Quick Actions let the light through, but keep enough of the surface for their labels to read well.
const tileSurface = {
  '--quick-action-surface': 'color-mix(in srgb, var(--background-color-primary) 64%, transparent)',
} as CSSProperties;

/** The top of an app's home screen: profile, search and notifications, then the balance and the main actions on a surface lit from below. */
export function HomeHeader({
  glow = 'success',
  glowColor,
  startContent,
  search,
  actions,
  children,
  className,
  style,
  ...props
}: HomeHeaderProps) {
  return (
    <header
      {...props}
      style={{ ...tileSurface, ...style }}
      className={cx(
        'relative isolate flex w-full flex-col gap-24 overflow-hidden rounded-b-(--shape-sheet-container) bg-primary px-16 pt-[max(16px,env(safe-area-inset-top))] pb-16 text-primary',
        className,
      )}
    >
      <div
        aria-hidden
        className={cx('noda-home-header-glow', glows[glow])}
        style={glowColor ? { color: glowColor } : undefined}
      />
      {(startContent || search || actions) && (
        <div className="flex items-center gap-8">
          {startContent && <div className="flex shrink-0 items-center">{startContent}</div>}
          <div className="ms-auto min-w-0 max-w-360 flex-1">{search}</div>
          {actions && <div className="flex shrink-0 items-center gap-8">{actions}</div>}
        </div>
      )}
      {children}
    </header>
  );
}
