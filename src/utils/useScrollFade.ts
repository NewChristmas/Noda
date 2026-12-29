import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';

export interface ScrollFadeOptions {
  orientation?: 'vertical' | 'horizontal';
  /** Which edges may fade. An edge never fades at its end of the scroll. */
  visibility?: 'both' | 'start' | 'end' | 'none';
  /** Fade length in px. */
  size: number;
  isDisabled?: boolean;
}

/**
 * Fades the edges of a scroller that have more content behind them. The fade is a CSS mask, so it matches any background
 * in any theme. The edges are measured on scroll, when the scroller or its content changes size
 * and after every render of the component that calls it.
 */
export function useScrollFade<T extends HTMLElement>({
  orientation = 'vertical',
  visibility = 'both',
  size,
  isDisabled,
}: ScrollFadeOptions): { ref: RefObject<T | null>; onScroll: () => void; style?: CSSProperties } {
  const ref = useRef<T>(null);
  const [edges, setEdges] = useState({ start: false, end: false });
  const vertical = orientation === 'vertical';

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el || isDisabled) return;
    const [pos, view, total] = vertical
      ? [el.scrollTop, el.clientHeight, el.scrollHeight]
      : [Math.abs(el.scrollLeft), el.clientWidth, el.scrollWidth];
    const start = pos > 1;
    const end = pos + view < total - 1;
    setEdges((now) => (now.start === start && now.end === end ? now : { start, end }));
  }, [vertical, isDisabled]);

  // After every render: the content may have changed without a scroll or a resize.
  useLayoutEffect(measure);
  useLayoutEffect(() => {
    if (!ref.current || isDisabled) return;
    const el = ref.current;
    // The children too: content that grows inside a scroller of a fixed height leaves the size of the scroller as it was.
    const sizes = new ResizeObserver(measure);
    const watch = () => {
      sizes.disconnect();
      sizes.observe(el);
      for (const child of el.children) sizes.observe(child, { box: 'border-box' });
    };
    // A list can fill itself after the component that calls this hook has rendered.
    const list = new MutationObserver(watch);
    list.observe(el, { childList: true });
    watch();
    return () => {
      sizes.disconnect();
      list.disconnect();
    };
  }, [measure, isDisabled]);

  if (isDisabled) return { ref, onScroll: measure };
  const start = edges.start && (visibility === 'both' || visibility === 'start') ? 'transparent' : 'black';
  const end = edges.end && (visibility === 'both' || visibility === 'end') ? 'transparent' : 'black';
  const mask = `linear-gradient(to ${vertical ? 'bottom' : 'right'}, ${start}, black ${size}px, black calc(100% - ${size}px), ${end})`;
  return { ref, onScroll: measure, style: { maskImage: mask, WebkitMaskImage: mask } };
}
