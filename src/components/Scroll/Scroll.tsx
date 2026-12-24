import { useCallback, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { ScrollShadow, type ScrollShadowProps } from '../ScrollShadow/ScrollShadow';
import { ScrollBar } from './ScrollBar';

export interface ScrollProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>,
    Pick<ScrollShadowProps, 'visibility' | 'size'> {
  /** Figma "Orientation". */
  orientation?: 'vertical' | 'horizontal';
  /** Scrolling content. */
  children?: ReactNode;
}

/**
 * Figma Scrollbar: native scrolling and keyboard, with the native bar hidden and a 10 px overlay bar on top.
 * The 6 px thumb widens its track on hover. Fades come from ScrollShadow (`visibility`, default none).
 * shortcut: LTR only; content size is watched through the first child, so wrap content in one element.
 */
export function Scroll({
  orientation = 'vertical',
  visibility = 'none',
  size,
  className = '',
  children,
  ...props
}: ScrollProps) {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useCallback(() => root.current?.firstElementChild as HTMLElement | null, []);

  return (
    <div
      ref={root}
      // Only the scroller's own focus: a focused field inside draws its own ring.
      className={`relative has-[>:focus-visible]:focus-ring rounded-(--shape-scrollbar-container) ${className}`}
    >
      <ScrollShadow
        {...props}
        orientation={orientation}
        visibility={visibility}
        size={size}
        className={`size-full outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${orientation === 'vertical' ? 'pr-10' : 'pb-10'}`}
      >
        {children}
      </ScrollShadow>
      <ScrollBar scroller={scroller} orientation={orientation} />
    </div>
  );
}
