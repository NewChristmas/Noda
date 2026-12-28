import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { ellipsis } from '../../utils/label';

export type BadgeVariant = 'soft' | 'solid' | 'outline';
export type BadgeColor = 'default' | 'accent' | 'info' | 'success' | 'warning' | 'danger';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  color?: BadgeColor;
  size?: BadgeSize;
  dot?: boolean;
  startContent?: ReactNode;
}

const colors: Record<BadgeVariant, Record<BadgeColor, string>> = {
  soft: {
    default: 'bg-fill-secondary text-secondary',
    // A tint, not a fixed grey: a selected row and a dark card have the colour of `accent-subtle`.
    accent: 'bg-accent/10 text-accent',
    info: 'bg-status-info-subtle text-status-info',
    success: 'bg-status-success-subtle text-status-success',
    warning: 'bg-status-warning-subtle text-status-warning',
    danger: 'bg-status-danger-subtle text-status-danger',
  },
  solid: {
    default: 'bg-inverse text-inverse',
    accent: 'bg-accent text-on-color',
    info: 'bg-status-info text-on-color',
    success: 'bg-status-success text-on-color',
    warning: 'bg-status-warning-strong text-on-warning-strong',
    danger: 'bg-status-danger text-on-color',
  },
  outline: {
    default: 'border border-primary text-secondary',
    accent: 'border border-accent text-accent',
    info: 'border border-status-info text-status-info',
    success: 'border border-status-success text-status-success',
    warning: 'border border-status-warning text-status-warning',
    danger: 'border border-status-danger text-status-danger',
  },
};

const sizes: Record<BadgeSize, string> = {
  sm: 'h-20 px-4 [&_svg]:shrink-0 [&_svg]:size-12',
  md: 'h-24 px-8 [&_svg]:shrink-0 [&_svg]:size-16',
};

export function Badge({
  variant = 'soft',
  color = 'default',
  size = 'md',
  dot,
  startContent,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      className={cx(
        'inline-flex max-w-full shrink-0 forced-edge items-center justify-center gap-4 whitespace-nowrap rounded-(--shape-badge-container) text-c2',
        colors[variant][color],
        sizes[size],
        className,
      )}
    >
      {dot && <span className="size-6 shrink-0 rounded-full bg-current forced-color-adjust-none" aria-hidden />}
      {startContent}
      {ellipsis(children)}
    </span>
  );
}
