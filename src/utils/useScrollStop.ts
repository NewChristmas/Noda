import { useEffect, useState, type RefObject } from 'react';

const stops = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/**
 * `tabIndex` for a scroller: 0 while its content is larger than the box and has nothing to focus, so the keyboard can reach it
 * and scroll. Chrome and Firefox do this by themselves, Safari does not.
 */
export function useScrollStop(ref: RefObject<HTMLElement | null>, key?: unknown) {
  const [isStop, setIsStop] = useState(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` changes when the content is another one.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const scrolls = el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
      setIsStop(scrolls && !el.querySelector(stops));
    };
    const sizes = new ResizeObserver(measure);
    const watch = () => {
      sizes.observe(el);
      for (const child of el.children) sizes.observe(child);
      measure();
    };
    watch();
    const nodes = new MutationObserver(watch);
    nodes.observe(el, { childList: true, subtree: true });
    return () => {
      sizes.disconnect();
      nodes.disconnect();
    };
  }, [ref, key]);
  return isStop ? 0 : undefined;
}
