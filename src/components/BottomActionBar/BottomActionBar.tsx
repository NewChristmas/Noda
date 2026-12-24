import type { HTMLAttributes } from 'react';
import { useBottomBar } from '../../utils/bottomBar';

export type BottomActionBarLayout = 'single' | 'stacked' | 'side-by-side';

export interface BottomActionBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma "Layout": one button, buttons stacked (main on top) or side by side (main on the right). Put the main button first. */
  layout?: BottomActionBarLayout;
  /** Figma "Fade" (on): a 24 px gradient above the bar so content scrolling under it never meets a hard edge. */
  hideFade?: boolean;
}

const layouts: Record<BottomActionBarLayout, string> = {
  single: 'flex-col [&>*]:w-full',
  stacked: 'flex-col [&>*]:w-full',
  // row-reverse puts the first (main) button on the right, as on iOS and Android.
  'side-by-side': 'flex-row-reverse [&>*]:min-w-0 [&>*]:flex-1',
};

/** Figma Bottom Action Bar: sticky bottom of a mobile screen with the main action. Use Button `lg`. */
export function BottomActionBar({
  layout = 'single',
  hideFade,
  className = '',
  children,
  ...props
}: BottomActionBarProps) {
  const bar = useBottomBar<HTMLDivElement>();
  return (
    <div {...props} ref={bar} data-bottom-action-bar className={`sticky bottom-0 z-sticky ${className}`}>
      {!hideFade && (
        <div
          aria-hidden
          className="pointer-events-none h-24 bg-linear-to-b from-transparent to-(--background-color-secondary)"
        />
      )}
      {/* Figma pads 36 at the bottom on a phone: 8 plus the home indicator. In an App Layout with a Tab Bar, 8 plus that bar. */}
      <div
        data-surface="secondary"
        className={`flex gap-8 bg-secondary px-16 pt-8 pb-[calc(8px+var(--bottom-nav-height,env(safe-area-inset-bottom,0px)))] ${layouts[layout]}`}
      >
        {children}
      </div>
    </div>
  );
}
