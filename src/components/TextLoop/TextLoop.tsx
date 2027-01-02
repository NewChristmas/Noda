import { useState, type ReactNode } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useLoop } from './useLoop';

export interface TextLoopProps {
  /** Items shown one after another: words, short phrases, icons. */
  items: ReactNode[];
  /** Time each item stays, in ms. Default 2000. */
  interval?: number;
  /** Stops on an item. The loop also pauses while hovered or focused. */
  paused?: boolean;
  /** Read by screen readers instead of the changing items. Default: all items joined with ", ". */
  'aria-label'?: string;
  className?: string;
}

/**
 * Cycles through items in place: the outgoing item grows and fades, the next one settles in from slightly smaller.
 * Changes are not announced; screen readers get the whole list once. Under reduced motion the items cross-fade.
 */
export function TextLoop({ items, interval = 2000, paused, 'aria-label': label, className }: TextLoopProps) {
  const [hold, setHold] = useState(false);
  const index = useLoop(items.length, interval, paused || hold);
  const text = label ?? items.filter((i) => typeof i === 'string' || typeof i === 'number').join(', ');
  return (
    <MotionConfig reducedMotion="user">
      <span
        className={`relative inline-grid min-w-0 max-w-full align-bottom ${className ?? ''}`}
        onPointerEnter={() => setHold(true)}
        onPointerLeave={() => setHold(false)}
        onFocus={() => setHold(true)}
        onBlur={() => setHold(false)}
      >
        {text && <span className="sr-only">{text}</span>}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={index}
            aria-hidden
            className="col-start-1 row-start-1 inline-block min-w-0 wrap-anywhere"
            initial={{ opacity: 0, scale: 0.8, filter: 'blur(4px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 1.2, filter: 'blur(4px)' }}
            transition={{ duration: 0.5, ease: [0.2, 0, 0, 1] }}
          >
            {items[index]}
          </motion.span>
        </AnimatePresence>
      </span>
    </MotionConfig>
  );
}
