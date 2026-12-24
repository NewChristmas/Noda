import { useEffect, useRef, useState, type PointerEvent } from 'react';

export interface ScrollBarProps {
  /** The scrolling element. Keep the function stable between renders. */
  scroller: () => HTMLElement | null;
  orientation: 'vertical' | 'horizontal';
  /** Where the track starts, in px: a sticky header above a vertical bar. */
  start?: number;
}

/**
 * Figma Scrollbar on top of a native scroller whose own bar is hidden: a 10 px track with a 6 px thumb.
 * Place it in a positioned box as large as the scroller. The content is watched through the scroller's first child.
 */
export function ScrollBar({ scroller, orientation, start = 0 }: ScrollBarProps) {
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
      const track = view - start;
      const len = Math.max(24, (view / total) * track);
      setThumb({ track, len, pos: (pos / (total - view)) * (track - len) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    el.addEventListener('scroll', measure, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener('scroll', measure);
    };
  }, [scroller, start, v]);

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

  return (
    <div
      aria-hidden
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
      style={v ? { top: start, height: thumb.track } : { left: start, width: thumb.track }}
      className={`group/bar absolute touch-none rounded-(--shape-scrollbar-container) transition-colors duration-(--duration-fast) ease-standard hover:bg-secondary motion-reduce:transition-none ${v ? 'inset-e-0 w-10' : 'bottom-0 h-10'}`}
    >
      <div
        style={
          v
            ? { height: thumb.len, transform: `translateY(${thumb.pos}px)` }
            : { width: thumb.len, transform: `translateX(${thumb.pos}px)` }
        }
        className={`absolute rounded-(--shape-scrollbar-thumb) bg-(--scrollbar-thumb,var(--background-color-strong)) transition-colors duration-(--duration-fast) group-hover/bar:bg-icon-tertiary motion-reduce:transition-none ${v ? 'top-0 inset-x-2' : 'left-0 inset-y-2'}`}
      />
    </div>
  );
}
