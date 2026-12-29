import { useLayoutEffect, useRef } from 'react';

/** A spring with almost no overshoot, as a CSS easing. SlidingMark.test.ts holds the formula. */
export const SLIDE =
  'linear(0.000,0.071,0.222,0.392,0.549,0.680,0.782,0.858,0.911,0.948,0.972,0.987,0.995,1.000,1.002,1.003,1.003,1.003,1.002,1.002,1.000)';

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Where the last mark of each kind stood, per list. */
const left = new WeakMap<Element, Map<string, { box: Box; at: number }>>();

/** The box of a mark inside its list: scrolling the page or the list, or moving the list, does not change it. */
const boxIn = (list: Element, mark: Element): Box => {
  const l = list.getBoundingClientRect();
  const m = mark.getBoundingClientRect();
  const x = list.scrollLeft - l.left;
  const y = list.scrollTop - l.top;
  return { left: m.left + x, top: m.top + y, right: m.right + x, bottom: m.bottom + y };
};

export interface SlidingMarkProps {
  /** Selector of the list the mark moves in, the closest one around it. */
  within: string;
  /** Tells apart two marks in one list. */
  name?: string;
  /** Milliseconds. */
  duration?: number;
  className?: string;
}

/**
 * The fill or line behind the current item. Render it inside that item, absolutely positioned: when another item becomes
 * current, its mark starts from where the last one stood. Only a move inside the list is animated. The list itself can
 * move at the same moment, on scroll or when the content above it loads, and the mark stays on its item.
 */
export function SlidingMark({ within, name = '', duration = 350, className }: SlidingMarkProps) {
  const ref = useRef<HTMLSpanElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: a mark slides once, when it appears.
  useLayoutEffect(() => {
    const mark = ref.current;
    const list = mark?.closest(within);
    if (!mark || !list) return;
    const marks = left.get(list) ?? new Map<string, { box: Box; at: number }>();
    left.set(list, marks);
    const last = marks.get(name);
    marks.delete(name);
    // An old box is not a neighbour the mark comes from: nothing was marked in between.
    if (last && performance.now() - last.at < 100 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const now = boxIn(list, mark);
      const from = last.box;
      if (Object.keys(now).some((side) => Math.abs(now[side as keyof Box] - from[side as keyof Box]) > 0.5)) {
        const css = getComputedStyle(mark);
        const inset = (side: keyof Box, sign: 1 | -1) => `${parseFloat(css[side]) + sign * (from[side] - now[side])}px`;
        // Insets and size, not a scale, which would squash round corners.
        mark.animate?.(
          [
            {
              left: inset('left', 1),
              right: inset('right', -1),
              top: inset('top', 1),
              bottom: inset('bottom', -1),
              width: `${from.right - from.left}px`,
              height: `${from.bottom - from.top}px`,
            },
            {
              left: css.left,
              right: css.right,
              top: css.top,
              bottom: css.bottom,
              width: css.width,
              height: css.height,
            },
          ],
          { duration, easing: CSS.supports('transition-timing-function', SLIDE) ? SLIDE : 'ease-out' },
        );
      }
    }
    // React runs this before it takes the mark out of the page, so a mark caught on its way hands over its real place.
    return () => {
      marks.set(name, { box: boxIn(list, mark), at: performance.now() });
    };
  }, []);
  return <span ref={ref} aria-hidden className={className} />;
}
