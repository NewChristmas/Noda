import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { ScrollShadow, type ScrollShadowProps } from '../ScrollShadow/ScrollShadow';

export interface ScrollProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>,
    Pick<ScrollShadowProps, 'visibility' | 'size'> {
  /** Figma "Orientation". */
  orientation?: 'vertical' | 'horizontal';
  /** Scrolling content. */
  children?: ReactNode;
}

/**
 * Figma Scrollbar: native scrolling and keyboard, with the native bar hidden and a 10 px overlay bar on top.
 * The 6 px thumb widens its track on hover. Fades come from ScrollShadow (`visibility`, default none).
 * shortcut: LTR only; content size is watched through the first child, so wrap content in one element.
 */
export function Scroll({
  orientation = 'vertical',
  visibility = 'none',
  size,
  className = '',
  children,
  ...props
}: ScrollProps) {
  const root = useRef<HTMLDivElement>(null);
  const grab = useRef<number | null>(null);
  const [thumb, setThumb] = useState<{ len: number; pos: number } | null>(null);
  const v = orientation === 'vertical';

  const scroller = useCallback(() => root.current?.firstElementChild as HTMLElement, []);
  const measure = useCallback(() => {
    const el = root.current?.firstElementChild as HTMLElement | null;
    if (!el) return;
    const [pos, view, total] = v
      ? [el.scrollTop, el.clientHeight, el.scrollHeight]
      : [el.scrollLeft, el.clientWidth, el.scrollWidth];
    if (total <= view + 1) return setThumb(null);
    const len = Math.max(24, (view / total) * view);
    setThumb({ len, pos: (pos / (total - view)) * (view - len) });
  }, [v]);

  useEffect(() => {
    measure();
    const el = scroller();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [measure, scroller]);

  // Scroll so the thumb start sits `pointer - grab` px into the track.
  const moveTo = (e: PointerEvent<HTMLDivElement>) => {
    const el = scroller();
    const rect = e.currentTarget.getBoundingClientRect();
    const [view, total, start, pointer] = v
      ? [el.clientHeight, el.scrollHeight, rect.top, e.clientY]
      : [el.clientWidth, el.scrollWidth, rect.left, e.clientX];
    const len = thumb!.len;
    const ratio = (pointer - start - (grab.current ?? 0)) / (view - len);
    const max = total - view;
    const next = Math.min(max, Math.max(0, ratio * max));
    if (v) el.scrollTop = next;
    else el.scrollLeft = next;
  };

  return (
    <div
      ref={root}
      // Only the scroller's own focus: a focused field inside draws its own ring.
      className={`relative has-[>:focus-visible]:focus-ring rounded-(--shape-scrollbar-container) ${className}`}
    >
      <ScrollShadow
        {...props}
        orientation={orientation}
        visibility={visibility}
        size={size}
        onScroll={(e) => {
          measure();
          props.onScroll?.(e);
        }}
        className={`size-full outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${v ? 'pr-10' : 'pb-10'}`}
      >
        {children}
      </ScrollShadow>
      {thumb && (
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
          className={`group/bar absolute touch-none rounded-(--shape-scrollbar-container) transition-colors duration-(--duration-fast) ease-standard hover:bg-secondary motion-reduce:transition-none ${v ? 'inset-y-0 right-0 w-10' : 'inset-x-0 bottom-0 h-10'}`}
        >
          <div
            style={
              v
                ? { height: thumb.len, transform: `translateY(${thumb.pos}px)` }
                : { width: thumb.len, transform: `translateX(${thumb.pos}px)` }
            }
            className={`absolute rounded-(--shape-scrollbar-thumb) bg-strong transition-colors duration-(--duration-fast) group-hover/bar:bg-icon-tertiary motion-reduce:transition-none ${v ? 'top-0 inset-x-2' : 'left-0 inset-y-2'}`}
          />
        </div>
      )}
    </div>
  );
}
