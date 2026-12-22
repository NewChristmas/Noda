import type { ComponentPropsWithoutRef } from 'react';

export type MarkerVariant = 'default' | 'separator' | 'border';

export interface MarkerProps extends ComponentPropsWithoutRef<'div'> {
  /** `separator`: the content sits between two 1 px lines. `border`: a 1 px line below. */
  variant?: MarkerVariant;
}

const variants: Record<MarkerVariant, string> = {
  default: '',
  separator:
    'before:mr-4 before:h-1 before:min-w-0 before:flex-1 before:bg-(--border-color-secondary) after:ml-4 after:h-1 after:min-w-0 after:flex-1 after:bg-(--border-color-secondary)',
  border: 'border-b border-secondary pb-8',
};

/** A line in a stream that is not a message: a date, a "new messages" divider, a checkpoint. */
export function Marker({ variant = 'default', className = '', ...props }: MarkerProps) {
  return (
    <div
      data-slot="marker"
      data-variant={variant}
      className={`group/marker relative flex min-h-16 w-full items-center gap-8 text-left text-p2 text-secondary [&_svg]:size-16 [&:is(a)]:underline [&:is(a)]:underline-offset-3 [&:is(a)]:hover:text-primary ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export function MarkerIcon({ className = '', ...props }: ComponentPropsWithoutRef<'span'>) {
  return (
    <span
      data-slot="marker-icon"
      aria-hidden
      className={`inline-flex size-16 shrink-0 items-center justify-center ${className}`}
      {...props}
    />
  );
}

export function MarkerContent({ className = '', ...props }: ComponentPropsWithoutRef<'span'>) {
  return (
    <span
      data-slot="marker-content"
      className={`min-w-0 wrap-break-word *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-primary group-data-[variant=separator]/marker:flex-none group-data-[variant=separator]/marker:text-center ${className}`}
      {...props}
    />
  );
}
