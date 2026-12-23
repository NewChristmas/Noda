import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

/** Bars that stick to the bottom of the screen: Tab Bar, Bottom Action Bar and the footers of Sheet and Drawer. */
const bars = new Set<HTMLElement>();
const listeners = new Set<() => void>();
const notify = () => {
  for (const listener of listeners) listener();
};

/** Tells floating parts such as toasts that this element is a bar at the bottom of the screen. */
export function useBottomBar<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    bars.add(el);
    notify();
    return () => {
      bars.delete(el);
      notify();
    };
  }, []);
  return ref;
}

/** Height of the strip at the bottom of the screen that a bar takes, or 0 when the bar is higher up or beside `target`. */
export function coveredBy(
  bar: Pick<DOMRect, 'top' | 'bottom' | 'left' | 'right' | 'height'>,
  target: Pick<DOMRect, 'left' | 'right'>,
  screenHeight: number,
  reach: number,
) {
  if (bar.height === 0 || bar.right <= target.left || bar.left >= target.right) return 0;
  // A sheet slides in from below the screen: count its bar where it will stop.
  if (bar.bottom >= screenHeight) return bar.height;
  return screenHeight - bar.bottom < reach ? screenHeight - bar.top : 0;
}

/**
 * Space that the bars at the bottom of the screen take under `target`, in px. Follows bars that appear, resize or
 * scroll; measures only while `isActive`. `reach` is how far from the bottom edge the target extends.
 */
export function useBottomInset(target: RefObject<HTMLElement | null>, isActive: boolean, reach: number) {
  const [inset, setInset] = useState(0);
  useLayoutEffect(() => {
    if (!isActive) return;
    const measure = () => {
      const el = target.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      setInset(
        Math.max(0, ...[...bars].map((bar) => coveredBy(bar.getBoundingClientRect(), box, window.innerHeight, reach))),
      );
    };
    const observer = new ResizeObserver(measure);
    const update = () => {
      observer.disconnect();
      for (const bar of bars) observer.observe(bar);
      measure();
    };
    update();
    listeners.add(update);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { capture: true, passive: true });
    // A sheet or a drawer has arrived at its place.
    window.addEventListener('transitionend', measure, { capture: true });
    return () => {
      listeners.delete(update);
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, { capture: true });
      window.removeEventListener('transitionend', measure, { capture: true });
    };
  }, [target, isActive, reach]);
  return inset;
}
