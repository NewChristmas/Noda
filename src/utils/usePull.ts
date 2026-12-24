import { useEffect, useRef, useState, type PointerEvent, type TouchEvent, type WheelEvent } from 'react';

interface UsePullOptions {
  /** Pull distance that counts, px. */
  threshold: number;
  /** Also pull with a mouse drag and a trackpad swipe, not only with touch. */
  desktop: boolean;
  isDisabled?: boolean;
  /** The pull passed the threshold and was released. With touch it runs inside the touch, so it may open the keyboard. */
  onPull: () => void;
}

// Rubber band: the further you pull, the harder it gets; never past `max`.
const band = (d: number, max: number) => max * (1 - 1 / ((d * 1.2) / max + 1));

/**
 * Pulling a scroller down at its top: spread `handlers` on the scroll container and move things by `pull` px. Give the
 * container `overscroll-y-contain`, which keeps the browser's own pull out.
 */
export function usePull({ threshold, desktop, isDisabled, onPull }: UsePullOptions) {
  const start = useRef<number | null>(null);
  const travel = useRef(0);
  const wheelIdle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [pull, setPullState] = useState(0);
  // The finger can lift before React has drawn its last moves, so the release reads the pull from here.
  const latest = useRef(0);
  const setPull = (next: number) => {
    latest.current = next;
    setPullState(next);
  };
  const [isDragging, setDragging] = useState(false);
  const max = threshold * 1.6;
  useEffect(() => () => clearTimeout(wheelIdle.current), []);

  const begin = (y: number, el: HTMLElement) => {
    if (isDisabled || el.scrollTop > 0) return;
    start.current = y;
    setDragging(true);
  };
  const move = (y: number) => {
    if (start.current === null) return;
    const dy = y - start.current;
    setPull(dy > 0 ? band(dy, max) : 0);
  };
  const release = () => {
    const pulled = latest.current;
    start.current = null;
    travel.current = 0;
    setDragging(false);
    setPull(0);
    if (pulled >= threshold) onPull();
  };
  const onTouchEnd = () => {
    if (start.current !== null) release();
  };
  const onPointerUp = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse' && start.current !== null) release();
  };

  const handlers = {
    onTouchStart: (e: TouchEvent<HTMLElement>) => begin(e.touches[0].clientY, e.currentTarget),
    onTouchMove: (e: TouchEvent<HTMLElement>) => move(e.touches[0].clientY),
    onTouchEnd,
    onTouchCancel: onTouchEnd,
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (!desktop || e.pointerType !== 'mouse' || e.button !== 0) return;
      begin(e.clientY, e.currentTarget);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType !== 'mouse' || start.current === null) return;
      // Capture only once it is clearly a drag, so plain clicks on the rows still land.
      if (e.clientY - start.current > 4 && !e.currentTarget.hasPointerCapture(e.pointerId))
        e.currentTarget.setPointerCapture(e.pointerId);
      move(e.clientY);
    },
    onPointerUp,
    onPointerCancel: onPointerUp,
    // Trackpad: a downward swipe at the top scrolls "up" past zero. Collect it as pull and release once the swipe stops.
    onWheel: (e: WheelEvent<HTMLElement>) => {
      if (!desktop || isDisabled || e.ctrlKey || e.currentTarget.scrollTop > 0) return;
      if (e.deltaY >= 0 && travel.current === 0) return;
      travel.current = Math.max(0, travel.current - e.deltaY);
      const next = band(travel.current, max);
      setDragging(true);
      setPull(next);
      clearTimeout(wheelIdle.current);
      wheelIdle.current = setTimeout(release, 140);
    },
  };

  return { pull, isDragging, handlers };
}
