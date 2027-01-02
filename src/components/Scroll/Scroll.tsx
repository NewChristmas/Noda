import { useCallback, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { ScrollShadow, type ScrollShadowProps } from '../ScrollShadow/ScrollShadow';
import { useMediaQuery } from '../../utils/useMediaQuery';
import { ScrollBar } from './ScrollBar';

/** A phone, or any screen used with a finger. */
const PHONE = '(max-width: 767px), (pointer: coarse)';

export interface ScrollProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>,
    Pick<ScrollShadowProps, 'visibility' | 'size'> {
  /** Figma "Orientation". On a phone a horizontal one has no bar: it scrolls with a swipe, and its edges fade where there is more. */
  orientation?: 'vertical' | 'horizontal';
  /**
   * The padding of the content at the edge of the bar, in px, for a card or a panel whose content scrolls: the bar runs down the middle
   * of that padding, clear of the rounded corners, and takes no width from the content. Without it the bar gets 10 px of its own.
   */
  inset?: number;
  /** Scrolling content. */
  children?: ReactNode;
}

/**
 * Figma Scrollbar: native scrolling and keyboard, with the native bar hidden and a 10 px overlay bar on top.
 * The 6 px thumb widens its track on hover. Fades come from ScrollShadow (`visibility`, default none).
 * shortcut: LTR only.
 */
export function Scroll({
  orientation = 'vertical',
  visibility,
  size,
  inset,
  className = '',
  children,
  ...props
}: ScrollProps) {
  const root = useRef<HTMLDivElement>(null);
  const isPhone = useMediaQuery(PHONE);
  const hasBar = orientation === 'vertical' || !isPhone;
  const scroller = useCallback(() => root.current?.firstElementChild as HTMLElement | null, []);

  return (
    <div
      ref={root}
      // A column, so the scroller also gives way to a `max-h-…` of this box.
      // Only the scroller's own focus: a focused field inside draws its own ring.
      className={`relative flex flex-col has-[>:focus-visible]:focus-ring ${inset === undefined ? 'rounded-(--shape-scrollbar-container)' : ''} ${className}`}
    >
      <ScrollShadow
        {...props}
        orientation={orientation}
        visibility={visibility ?? (hasBar ? 'none' : 'both')}
        size={size}
        className={`size-full min-h-0 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${inset !== undefined ? 'rounded-[inherit]' : orientation === 'vertical' ? 'pr-10' : hasBar ? 'pb-10' : ''}`}
      >
        {children}
      </ScrollShadow>
      {hasBar && (
        <ScrollBar scroller={scroller} orientation={orientation} inset={inset} start={inset && 16} end={inset && 16} />
      )}
    </div>
  );
}
