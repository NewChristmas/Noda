import type { HTMLAttributes } from 'react';
import { useScrollFade } from '../../utils/useScrollFade';

export interface ScrollShadowProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'vertical' | 'horizontal';
  /** Which edge fades are allowed. They still hide at the matching scroll end. */
  visibility?: 'both' | 'start' | 'end' | 'none';
  /** Fade length in px. Figma: 48 vertical, 40 horizontal. */
  size?: number;
}

/** The fade is a CSS mask on the scroller, so it matches any background in any theme. */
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
  const vertical = orientation === 'vertical';
  const fade = useScrollFade<HTMLDivElement>({ orientation, visibility, size: size ?? (vertical ? 48 : 40) });
  return (
    <div
      {...props}
      ref={fade.ref}
      tabIndex={tabIndex}
      role={role ?? (props['aria-label'] ? 'region' : undefined)}
      onScroll={(e) => {
        fade.onScroll();
        onScroll?.(e);
      }}
      className={`${vertical ? 'overflow-y-auto break-words' : 'overflow-x-auto'} ${className}`}
      style={{ ...fade.style, ...style }}
    />
  );
}
