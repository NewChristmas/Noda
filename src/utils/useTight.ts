import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

const sticksOut = (el: HTMLElement) => {
  const box = el.getBoundingClientRect();
  return [...el.children].some((child) => {
    const r = child.getBoundingClientRect();
    return r.width > 0 && (r.right > box.right + 1 || r.left < box.left - 1);
  });
};

/**
 * Tells a row that its children do not fit, so it can switch to a narrower layout: `[ref, room]`, where `room` is the
 * width it has, or `undefined` while everything fits. The wide layout is tried again when the parent gets wider
 * or `key` changes. It is measured before paint, so the wide layout never flashes.
 */
export function useTight<T extends HTMLElement>(key?: unknown): [RefObject<T | null>, number | undefined] {
  const ref = useRef<T>(null);
  const [room, setRoom] = useState<number>();
  // The parent's width when the wide layout last failed: only a wider parent is worth another try.
  const failedAt = useRef(0);
  const lastKey = useRef(key);

  // Runs after every render, as the content may have changed.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (lastKey.current !== key && room !== undefined) {
      setRoom(undefined);
    } else if (sticksOut(el)) {
      if (room === undefined) failedAt.current = el.parentElement?.clientWidth ?? 0;
      setRoom(el.clientWidth);
    }
    lastKey.current = key;
  });

  const [parentWidth, setParentWidth] = useState(0);
  useLayoutEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    // The new width re-renders the row, and the effect above measures it.
    const observer = new ResizeObserver(() => setParentWidth(parent.clientWidth));
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (parentWidth > failedAt.current) setRoom(undefined);
  }, [parentWidth]);

  return [ref, room];
}
