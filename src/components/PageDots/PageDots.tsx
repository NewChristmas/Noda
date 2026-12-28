import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { motion, useReducedMotion, type Transition } from 'motion/react';
import { useMessages } from '../LocaleProvider/useMessages';
import { useTight } from '../../utils/useTight';

export type PageDotsSize = 'sm' | 'md';

export interface PageDotsProps {
  /** Number of pages. Nothing is drawn for one page or fewer. */
  count: number;
  /** Current page, 0-based (controlled). */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** sm: 6 px dots and a 20 px pill. md: 8 px dots and a 24 px pill. */
  size?: PageDotsSize;
  /** Light dots for use over images and dark media. */
  inverse?: boolean;
  isDisabled?: boolean;
  /** Name of the group. Defaults to "Pages". */
  'aria-label'?: string;
  /** Label of one dot; receives the 0-based index. Defaults to "Page N". */
  getDotLabel?: (index: number) => string;
  className?: string;
}

const dims: Record<PageDotsSize, { dot: number; pill: number; gap: number }> = {
  sm: { dot: 6, pill: 20, gap: 6 },
  md: { dot: 8, pill: 24, gap: 8 },
};

// The new pill opens first on a short spring, the old one closes later with a small overshoot,
// so the current page seems to pour from one dot into the next.
const open: Transition = { type: 'spring', duration: 0.14, bounce: 0 };
const close: Transition = { type: 'spring', duration: 0.32, bounce: 0.25 };
const still: Transition = { duration: 0 };

/** A row of dots for paged content: the current page is a pill. Tap a dot, or drag along the row to scrub. */
export function PageDots({
  count,
  page,
  defaultPage = 0,
  onPageChange,
  size = 'sm',
  inverse = false,
  isDisabled = false,
  'aria-label': labelProp,
  getDotLabel: getDotLabelProp,
  className = '',
}: PageDotsProps) {
  const t = useMessages();
  const label = labelProp ?? t('pageDots.label');
  const getDotLabel = getDotLabelProp ?? ((i: number) => t('pagination.page', { page: i + 1 }));
  const [inner, setInner] = useState(defaultPage);
  const current = Math.min(Math.max(page ?? inner, 0), Math.max(count - 1, 0));
  const reduce = useReducedMotion();
  const [row, room] = useTight<HTMLDivElement>(`${count} ${size}`);
  const dots = useRef<(HTMLButtonElement | null)[]>([]);
  const scrub = useRef<{ x: number; active: boolean } | null>(null);
  const { dot, pill, gap } = dims[size];

  // Too many dots for the width: only the ones around the current page are drawn, smaller at an end that has more.
  const visible =
    room === undefined ? count : Math.max(1, Math.min(count, Math.floor((room - pill) / (dot + gap)) + 1));
  const first = Math.min(Math.max(current - Math.floor(visible / 2), 0), count - visible);
  const last = first + visible - 1;

  // A dot reached with the keyboard may only be drawn after the page changes.
  const focusNext = useRef(false);
  useEffect(() => {
    if (focusNext.current) dots.current[current]?.focus();
    focusNext.current = false;
  }, [current]);

  if (count <= 1) return null;

  const go = (i: number, focus = false) => {
    const next = Math.min(Math.max(i, 0), count - 1);
    if (focus) {
      dots.current[next]?.focus();
      focusNext.current = !dots.current[next];
    }
    if (next === current) return;
    setInner(next);
    onPageChange?.(next);
  };

  // The dot under the pointer, by the dots' real positions (the pill is wider than the rest).
  const indexAt = (x: number) => {
    let best = 0;
    let dist = Infinity;
    dots.current.forEach((el, i) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const d = Math.abs(x - (r.left + r.width / 2));
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    return best;
  };

  const onPointerDown = (e: PointerEvent) => {
    if (isDisabled || e.button !== 0) return;
    scrub.current = { x: e.clientX, active: false };
  };
  const onPointerMove = (e: PointerEvent) => {
    const s = scrub.current;
    if (!s) return;
    // A few pixels of travel turn a tap into a scrub.
    if (!s.active && Math.abs(e.clientX - s.x) > 6) {
      s.active = true;
      row.current?.setPointerCapture(e.pointerId);
    }
    if (s.active) go(indexAt(e.clientX));
  };
  const onPointerEnd = () => {
    scrub.current = null;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const rtl = row.current ? getComputedStyle(row.current).direction === 'rtl' : false;
    const keys: Record<string, number> = {
      ArrowRight: rtl ? current - 1 : current + 1,
      ArrowLeft: rtl ? current + 1 : current - 1,
      Home: 0,
      End: count - 1,
    };
    if (e.key in keys) {
      e.preventDefault();
      go(keys[e.key], true);
    }
  };

  const tone = (on: boolean) =>
    inverse
      ? on
        ? 'var(--noda-neutral-50)'
        : 'color-mix(in srgb, var(--noda-neutral-50) 55%, transparent)'
      : on
        ? 'var(--background-color-accent)'
        : 'var(--border-color-strong)';

  return (
    <div
      ref={row}
      role="group"
      aria-label={label}
      aria-disabled={isDisabled || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
      className={`inline-flex max-w-full touch-pan-y items-center py-8 select-none ${isDisabled ? 'pointer-events-none opacity-45' : ''} ${className}`}
      style={{ gap }}
    >
      {Array.from({ length: visible }, (_, n) => {
        const i = first + n;
        const on = i === current;
        return (
          <motion.button
            key={i}
            ref={(el) => {
              dots.current[i] = el;
            }}
            type="button"
            disabled={isDisabled}
            tabIndex={on ? 0 : -1}
            aria-label={getDotLabel(i)}
            aria-current={on || undefined}
            onClick={() => go(i)}
            initial={false}
            animate={{
              width: on ? pill : dot,
              backgroundColor: tone(on),
              scale: (i === first && i > 0) || (i === last && i < count - 1) ? 0.6 : 1,
            }}
            transition={reduce ? still : on ? open : close}
            // The hit area is larger than the dot.
            className="relative shrink-0 cursor-pointer rounded-(--shape-carousel-dot-container) outline-none before:absolute before:-inset-y-12 before:-inset-x-4 pointer-coarse:before:-inset-y-19 focus-visible:focus-ring"
            style={{ height: dot }}
          />
        );
      })}
    </div>
  );
}
