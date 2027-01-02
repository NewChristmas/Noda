import type { HTMLAttributes } from 'react';

export type SurfaceVariant = 'default' | 'secondary' | 'tertiary' | 'outline';

export interface SurfaceProps extends HTMLAttributes<HTMLElement> {
  variant?: SurfaceVariant;
  /** Element to render: `section` when it has a heading, `aside` for a sidebar. */
  as?: 'div' | 'section' | 'aside';
}

const variants: Record<SurfaceVariant, string> = {
  default: 'border border-secondary bg-primary',
  secondary: 'bg-secondary forced-edge',
  tertiary: 'bg-tertiary forced-edge',
  outline: 'border border-primary',
};

export function Surface({ variant = 'default', as: Tag = 'div', className = '', ...props }: SurfaceProps) {
  return (
    <Tag
      // Quiet controls inside keep apart from the fill (see `data-surface` in noda.css). `outline` shows what is under it.
      data-surface={variant === 'outline' ? undefined : variant === 'default' ? 'primary' : variant}
      {...props}
      className={`rounded-(--shape-surface-container) p-16 break-words ${variants[variant]} ${className}`}
    />
  );
}
