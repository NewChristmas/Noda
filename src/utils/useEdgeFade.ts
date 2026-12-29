import { useCallback, useEffect, useRef, useState } from 'react';

const FADE = 40;

/** Which sides of a sideways scroller have more to scroll to. In RTL `scrollLeft` runs from 0 down to `-max`. */
export function hiddenSides(scrollLeft: number, clientWidth: number, scrollWidth: number, rtl: boolean) {
  const max = scrollWidth - clientWidth;
  const fromLeft = rtl ? max + scrollLeft : scrollLeft;
  return { left: fromLeft > 1, right: fromLeft < max - 1 };
}

/**
 * A mask that fades the sides of a sideways scroller with more content behind them, for scrollers without a scrollbar.
 * `mask` is undefined while everything fits. Call `measure` in `onScroll`.
 */
export function useEdgeFade<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [side, setSide] = useState({ left: false, right: false });
  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === 'rtl';
    const next = hiddenSides(el.scrollLeft, el.clientWidth, el.scrollWidth, rtl);
    setSide((s) => (s.left === next.left && s.right === next.right ? s : next));
  }, []);
  // After every render: the content may have changed without a change of the scroller's own size.
  useEffect(measure);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    for (const child of el.children) ro.observe(child);
    return () => ro.disconnect();
  }, [measure]);
  const mask =
    side.left || side.right
      ? `linear-gradient(to right, ${side.left ? 'transparent' : '#000'}, #000 ${FADE}px, #000 calc(100% - ${FADE}px), ${side.right ? 'transparent' : '#000'})`
      : undefined;
  return { ref, mask, measure };
}
