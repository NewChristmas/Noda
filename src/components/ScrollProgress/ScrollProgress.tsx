import { useMessages } from '../LocaleProvider/useMessages';
import { useEffect, useState, type RefObject } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

export interface ScrollProgressProps {
  /** The scrolling element. Default: the page. */
  container?: RefObject<HTMLElement | null>;
  /** Number of ruler ticks. Default 32. */
  ticks?: number;
  /** Shows the percentage next to the active tick. Default true. */
  showValue?: boolean;
  /** Accessible name. Default "Reading progress". */
  'aria-label'?: string;
  /** Height and position. Default: 240 px tall; place it with `className` (for example `fixed left-24 top-1/2 -translate-y-1/2`). */
  className?: string;
}

/**
 * A vertical ruler that tracks scroll: the tick at the current position stretches and the percentage rides next to it.
 * The marker follows the scroll on a spring; under reduced motion it jumps.
 */
export function ScrollProgress({
  container,
  ticks = 32,
  showValue = true,
  'aria-label': labelProp,
  className,
}: ScrollProgressProps) {
  const t = useMessages();
  const label = labelProp ?? t('scrollProgress.label');
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll(container ? { container } : undefined);
  const spring = useSpring(scrollYProgress, { stiffness: 260, damping: 32, mass: 0.4 });
  const progress = reduce ? scrollYProgress : spring;
  const top = useTransform(progress, (p) => `${p * 100}%`);
  const [value, setValue] = useState(0);
  useMotionValueEvent(progress, 'change', (p) => setValue(Math.round(Math.min(1, Math.max(0, p)) * 100)));
  useEffect(() => setValue(Math.round(scrollYProgress.get() * 100)), [scrollYProgress]);

  const active = Math.round((value / 100) * (ticks - 1));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={`relative flex h-240 w-48 flex-col justify-between ${className ?? ''}`}
    >
      {Array.from({ length: ticks }, (_, i) => {
        const d = Math.abs(i - active);
        const width =
          d === 0
            ? 'w-24 bg-(--text-color-primary)'
            : d === 1
              ? 'w-16 bg-(--border-color-strong)'
              : 'w-12 bg-(--border-color-primary)';
        return (
          <span
            key={i}
            aria-hidden
            className={`block h-1 rounded-full transition-[width,background-color] duration-(--duration-fast) ease-standard motion-reduce:transition-none ${width}`}
          />
        );
      })}
      {showValue && (
        <motion.span
          aria-hidden
          style={{ top }}
          className="absolute left-32 -translate-y-1/2 text-c1 font-medium text-primary tabular-nums"
        >
          {value}
        </motion.span>
      )}
    </div>
  );
}
