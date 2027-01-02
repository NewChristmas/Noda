import type { HTMLAttributes } from 'react';
import './Skeleton.css';

export type SkeletonShape = 'text' | 'circle' | 'rect';
export type SkeletonAnimation = 'shimmer' | 'none';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Sets the default size and radius; resize with `width`, `height` or className utilities. */
  shape?: SkeletonShape;
  animationType?: SkeletonAnimation;
  width?: number | string;
  height?: number | string;
}

// Figma default sizes and radii per shape.
const shapes: Record<SkeletonShape, string> = {
  text: 'h-12 w-240 rounded-(--shape-skeleton-container-text)',
  circle: 'size-40 rounded-full',
  rect: 'h-180 w-320 rounded-(--shape-skeleton-container-rect)',
};

/** Decoration only: hidden from assistive technology. Mark the loading region with `aria-busy` instead. */
export function Skeleton({
  shape = 'text',
  animationType = 'shimmer',
  width,
  height,
  className = '',
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden
      {...props}
      className={`relative [:where(&)]:shrink-0 max-w-full overflow-hidden bg-fill-secondary motion-reduce:animate-pulse ${shapes[shape]} ${className}`}
      style={{ width, height, ...style }}
    >
      {animationType === 'shimmer' && (
        <div className="absolute inset-0 animate-[noda-shimmer_var(--duration-slower)_var(--ease-linear)_infinite] bg-[linear-gradient(90deg,transparent,var(--background-color-primary),transparent)] opacity-60 motion-reduce:hidden" />
      )}
    </div>
  );
}
