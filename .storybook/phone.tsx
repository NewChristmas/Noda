import type { ReactNode } from 'react';
import { BatteryFull, WifiHigh } from 'lucevias';

const noBar = '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

// What `env(safe-area-inset-top)` does on a real phone.
const safeArea = '[&_header]:pt-60! [&_.noda-collapsing-header-bar]:h-108! [&_.noda-collapsing-header-bar]:pt-52!';

/** A phone around the mobile examples: status bar, rounded screen, home indicator. Not part of the library. */
export function Phone({
  tinted,
  children,
  label = 'Screen',
  scrolls = true,
  footer,
  height = 'h-700',
  underStatusBar,
}: {
  /** Grey screen, for white cards on it. */
  tinted?: boolean;
  children: ReactNode;
  label?: string;
  /** The screen scrolls by itself. Turn off for a component that brings its own scroller. */
  scrolls?: boolean;
  /** Stays at the bottom, over the content. */
  footer?: ReactNode;
  height?: string;
  /** The page starts under the status bar, as with a safe area on a real phone: for a colored header. */
  underStatusBar?: boolean;
}) {
  const surface = tinted ? 'bg-secondary' : 'bg-primary';
  return (
    <div className="mx-auto w-406 max-w-full rounded-[56px] bg-(--noda-neutral-900) p-8 shadow-3 dark:bg-(--noda-neutral-700)">
      <div
        data-surface={tinted ? 'secondary' : 'primary'}
        className={`group/phone relative flex ${height} flex-col overflow-hidden rounded-[48px] text-primary ${surface}`}
      >
        <div
          aria-hidden
          className={`grid h-52 shrink-0 grid-cols-[1fr_auto_1fr] items-center px-28 pt-8 ${underStatusBar ? 'pointer-events-none absolute inset-x-0 top-0 z-sticky text-[#fff] transition-colors duration-(--duration-medium) group-has-data-collapsed/phone:text-primary' : ''}`}
        >
          <span className="ps-8 text-p2 font-semibold tabular-nums">9:41</span>
          <span className="h-28 w-100 rounded-full bg-[#000]" />
          <span className="flex items-center justify-end gap-4 [&_svg]:size-18">
            <svg viewBox="0 0 18 18" fill="currentColor">
              <rect x="1" y="11" width="3" height="4" rx="1" />
              <rect x="5" y="8.5" width="3" height="6.5" rx="1" />
              <rect x="9" y="6" width="3" height="9" rx="1" />
              <rect x="13" y="3" width="3" height="12" rx="1" />
            </svg>
            <WifiHigh weight="bold" />
            <BatteryFull weight="fill" />
          </span>
        </div>
        {scrolls ? (
          <section
            aria-label={label}
            tabIndex={0}
            className={`min-h-0 flex-1 overflow-y-auto pb-32 outline-none focus-visible:focus-ring-inset ${noBar} ${underStatusBar ? `isolate ${safeArea}` : ''}`}
          >
            {children}
          </section>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        )}
        {footer && <div className="absolute inset-x-0 bottom-0 pb-12">{footer}</div>}
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-8 left-1/2 z-sticky h-5 w-136 -translate-x-1/2 rounded-full bg-(--text-color-primary)"
        />
      </div>
    </div>
  );
}
