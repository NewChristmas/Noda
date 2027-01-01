import { useLayoutEffect, useRef } from 'react';
import { toMs } from '../../utils/toMs';

/** The width of the strip, `w-48`. */
const STRIP = 48;

interface Options {
  isCollapsed: boolean;
  /** The width of the unfolded column. */
  width: number;
  onToggle?: () => void;
}

/**
 * Folding replaces the column with a strip and back. The columns after it slide to their new place, and the focus goes from
 * the button that was pressed to the one that undoes it: both have `data-fold`.
 */
export function useFold({ isCollapsed, width, onToggle }: Options) {
  const rootRef = useRef<HTMLDivElement>(null);
  const last = useRef(isCollapsed);
  const pressed = useRef(false);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || last.current === isCollapsed) return;
    last.current = isCollapsed;
    if (pressed.current) root.querySelector<HTMLElement>('[data-fold]')?.focus({ preventScroll: true });
    pressed.current = false;
    const css = getComputedStyle(root);
    const timing = {
      duration: toMs(css.getPropertyValue('--duration-medium')),
      easing: css.getPropertyValue('--ease-enter'),
    };
    root.animate([{ opacity: 0 }, {}], timing);
    // The margin stands in for the width, so the cards don't wrap again on every frame.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      root.animate([{ marginInlineEnd: `${isCollapsed ? width - STRIP : STRIP - width}px` }, {}], timing);
  }, [isCollapsed, width]);

  const toggle = () => {
    pressed.current = true;
    onToggle?.();
  };
  return { rootRef, toggle };
}
