import { useEffect, useRef, useState, type PointerEvent } from 'react';

const HOLD_MS = 500;
const HOLD_SLOP = 8;

/**
 * Press and hold with a finger or a pen; a mouse has other ways. `onHold` gets the point that was pressed. A finger is
 * never quite still, so a few pixels of travel don't count. `ignore` is a selector of what inside has a press of its own.
 */
export function usePressAndHold(onHold?: (at: { x: number; y: number }) => void, ignore?: string) {
  const [isHolding, setHolding] = useState(false);
  const cancel = useRef<() => void>(undefined);
  useEffect(() => () => cancel.current?.(), []);
  if (!onHold) return { isHolding: false, handlers: undefined };

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' || (ignore && (e.target as Element).closest(ignore))) return;
    cancel.current?.();
    const { clientX: x, clientY: y } = e;
    const listeners = new AbortController();
    const stop = () => {
      clearTimeout(timer);
      listeners.abort();
      setHolding(false);
    };
    const timer = setTimeout(() => {
      stop();
      onHold({ x, y });
    }, HOLD_MS);
    cancel.current = stop;
    setHolding(true);
    // On the window: React Aria releases the pointer, so a fast swipe leaves the element before its first move and the
    // element never hears of it.
    const options = { signal: listeners.signal, capture: true };
    window.addEventListener(
      'pointermove',
      (move) => {
        if (Math.hypot(move.clientX - x, move.clientY - y) > HOLD_SLOP) stop();
      },
      options,
    );
    window.addEventListener('pointerup', stop, options);
    window.addEventListener('pointercancel', stop, options);
  };
  return { isHolding, handlers: { onPointerDown } };
}
