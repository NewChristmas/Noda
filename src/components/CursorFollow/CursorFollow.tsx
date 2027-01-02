import type { HTMLAttributes, ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useState } from 'react';

export type CursorFollowVariant = 'simple' | 'spring';

export interface CursorFollowProps extends HTMLAttributes<HTMLDivElement> {
  /** `simple` sticks to the pointer; `spring` trails it with a soft lag. Under reduced motion both stick. */
  variant?: CursorFollowVariant;
  /** What follows the pointer. Default: a 12 px dot in the primary text colour. */
  follower?: ReactNode;
  children?: ReactNode;
}

/**
 * An area where a decorative follower trails the mouse or pen (not touch). It is `aria-hidden` and ignores pointer
 * events, so the content under it stays clickable. Use it for hero blocks, previews and playful empty states.
 */
export function CursorFollow({
  variant = 'spring',
  follower,
  children,
  className,
  onPointerMove,
  onPointerLeave,
  ...props
}: CursorFollowProps) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 22, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 220, damping: 22, mass: 0.6 });
  const [shown, setShown] = useState(false);
  const lag = variant === 'spring' && !reduce;

  return (
    <div
      {...props}
      className={`relative overflow-hidden break-words ${className ?? ''}`}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (e.pointerType === 'touch') return;
        const r = e.currentTarget.getBoundingClientRect();
        const nx = e.clientX - r.left;
        const ny = e.clientY - r.top;
        if (!shown) {
          sx.jump(nx);
          sy.jump(ny);
        }
        x.set(nx);
        y.set(ny);
        setShown(true);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        setShown(false);
      }}
    >
      {children}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 z-5"
        style={{ x: lag ? sx : x, y: lag ? sy : y }}
      >
        <motion.div
          className="-translate-x-1/2 -translate-y-1/2"
          initial={false}
          animate={{ scale: shown ? 1 : 0, opacity: shown ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.2, ease: [0.2, 0, 0, 1] }}
        >
          {follower ?? <span className="block size-12 rounded-full bg-(--text-color-primary)" />}
        </motion.div>
      </motion.div>
    </div>
  );
}
