import { useCallback, useEffect, useRef, useState, type HTMLAttributes } from 'react';

export interface ScrollShadowProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'vertical' | 'horizontal';
  /** Which edge fades are allowed. They still hide at the matching scroll end. */
  visibility?: 'both' | 'start' | 'end' | 'none';
  /** Fade length in px. Figma: 48 vertical, 40 horizontal. */
  size?: number;
}

/**
 * The fade is a CSS mask on the scroller, so it matches any background in any theme.
 * shortcut: edges are measured on scroll and on container resize, not when content changes size alone.
 */
export function ScrollShadow({
  orientation = 'vertical',
  visibility = 'both',
  size,
  className = '',
  style,
  onScroll,
  role,
  tabIndex = 0,
  ...props
}: ScrollShadowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });
  const vertical = orientation === 'vertical';
  const fade = size ?? (vertical ? 48 : 40);

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const [pos, view, total] = vertical
      ? [el.scrollTop, el.clientHeight, el.scrollHeight]
      : [Math.abs(el.scrollLeft), el.clientWidth, el.scrollWidth];
    setEdges({ start: pos > 1, end: pos + view < total - 1 });
  }, [vertical]);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
  }, [measure]);

  const start = edges.start && (visibility === 'both' || visibility === 'start') ? 'transparent' : 'black';
  const end = edges.end && (visibility === 'both' || visibility === 'end') ? 'transparent' : 'black';
  const mask = `linear-gradient(to ${vertical ? 'bottom' : 'right'}, ${start}, black ${fade}px, black calc(100% - ${fade}px), ${end})`;

  return (
    <div
      {...props}
      ref={ref}
      tabIndex={tabIndex}
      role={role ?? (props['aria-label'] ? 'region' : undefined)}
      onScroll={(e) => {
        measure();
        onScroll?.(e);
      }}
      className={`${vertical ? 'overflow-y-auto' : 'overflow-x-auto'} ${className}`}
      style={{ maskImage: mask, WebkitMaskImage: mask, ...style }}
    />
  );
}
