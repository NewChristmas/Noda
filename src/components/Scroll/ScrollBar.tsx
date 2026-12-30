import { useEffect, useRef, useState, type PointerEvent } from 'react';

export interface ScrollBarProps {
  /** The scrolling element. Keep the function stable between renders. */
  scroller: () => HTMLElement | null;
  orientation: 'vertical' | 'horizontal';
  /** Where the track starts, in px: a sticky header above a vertical bar. */
  start?: number;
  /** The same at the other end. */
  end?: number;
  /** The padding of the content at this edge, in px: the bar runs down its middle. The thumb is half as wide, 6 px at most. */
  inset?: number;
  className?: string;
}

/**
 * Figma Scrollbar on top of a native scroller whose own bar is hidden: a 10 px track with a 6 px thumb.
 * Place it in a positioned box as large as the scroller. The content is watched through the children of the scroller.
 */
export function ScrollBar({ scroller, orientation, start = 0, end = 0, inset, className = '' }: ScrollBarProps) {
  const grab = useRef<number | null>(null);
  const [thumb, setThumb] = useState<{ track: number; len: number; pos: number } | null>(null);
  const v = orientation === 'vertical';

  useEffect(() => {
    const el = scroller();
    if (!el) return;
    const measure = () => {
      const [pos, view, total] = v
        ? [el.scrollTop, el.clientHeight, el.scrollHeight]
        : [el.scrollLeft, el.clientWidth, el.scrollWidth];
      if (total <= view + 1) return setThumb(null);
      const track = view - start - end;
      const len = Math.max(24, (view / total) * track);
      setThumb({ track, len, pos: (pos / (total - view)) * (track - len) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const watch = () => {
      for (const child of el.children) ro.observe(child);
    };
    watch();
    const mo = new MutationObserver(watch);
    mo.observe(el, { childList: true });
    el.addEventListener('scroll', measure, { passive: true });
    return () => {
      ro.disconnect();
      mo.disconnect();
      el.removeEventListener('scroll', measure);
    };
  }, [scroller, start, end, v]);

  if (!thumb) return null;

  // Scroll so the thumb start sits `pointer - grab` px into the track.
  const moveTo = (e: PointerEvent<HTMLDivElement>) => {
    const el = scroller();
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const [max, from, pointer] = v
      ? [el.scrollHeight - el.clientHeight, rect.top, e.clientY]
      : [el.scrollWidth - el.clientWidth, rect.left, e.clientX];
    const ratio = (pointer - from - (grab.current ?? 0)) / (thumb.track - thumb.len);
    const next = Math.min(max, Math.max(0, ratio * max));
    if (v) el.scrollTop = next;
    else el.scrollLeft = next;
  };

  const side = inset === undefined ? undefined : (inset - Math.min(inset / 2, 6)) / 2;
  return (
    <div
      aria-hidden
      // The bar lies over the scroller, not in it, so the wheel has to be passed on.
      onWheel={(e) => scroller()?.scrollBy(v ? { top: e.deltaY } : { left: e.deltaX || e.deltaY })}
      onPointerDown={(e) => {
        const r = (e.target as HTMLElement).getBoundingClientRect();
        // Grab the thumb where it was hit; a click on the bare track centers the thumb on the pointer.
        grab.current = e.target === e.currentTarget ? thumb.len / 2 : v ? e.clientY - r.top : e.clientX - r.left;
        e.currentTarget.setPointerCapture(e.pointerId);
        moveTo(e);
      }}
      onPointerMove={(e) => grab.current !== null && moveTo(e)}
      onPointerUp={() => (grab.current = null)}
      onPointerCancel={() => (grab.current = null)}
      style={v ? { top: start, height: thumb.track, width: inset } : { left: start, width: thumb.track, height: inset }}
      className={`group/bar absolute z-sticky touch-none rounded-(--shape-scrollbar-container) transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none ${inset === undefined ? 'hover:bg-secondary' : 'pointer-coarse:pointer-events-none'} ${v ? 'inset-e-0 w-10' : 'bottom-0 h-10'} ${className}`}
    >
      <div
        style={
          v
            ? { height: thumb.len, insetInline: side, transform: `translateY(${thumb.pos}px)` }
            : { width: thumb.len, insetBlock: side, transform: `translateX(${thumb.pos}px)` }
        }
        className={`absolute rounded-(--shape-scrollbar-thumb) bg-(--scrollbar-thumb,var(--background-color-strong)) transition-colors duration-(--duration-fast) group-hover/bar:bg-icon-tertiary motion-reduce:transition-none ${v ? 'top-0 inset-x-2' : 'left-0 inset-y-2'}`}
      />
    </div>
  );
}
