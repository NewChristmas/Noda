import { cloneElement, isValidElement, type ComponentPropsWithoutRef, type ReactElement } from 'react';
import { cx } from '../../utils/cx';

export type BubbleVariant = 'default' | 'secondary' | 'muted' | 'tinted' | 'outline' | 'ghost' | 'destructive';

export interface BubbleProps extends ComponentPropsWithoutRef<'div'> {
  /** Figma "Variant". */
  variant?: BubbleVariant;
  /** Figma "Align": `end` pushes the bubble to the right (the sender's own messages). */
  align?: 'start' | 'end';
}

const root =
  'group/bubble relative flex w-fit max-w-[80%] min-w-0 flex-col gap-4 data-[align=end]:self-end data-[variant=ghost]:max-w-full';

/** Several bubbles of one sender, 8 px apart. Put `align` on each Bubble, not on the group. */
export function BubbleGroup({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div data-slot="bubble-group" className={`flex min-w-0 flex-col gap-8 ${className}`} {...props} />;
}

export function Bubble({ variant = 'default', align = 'start', className = '', ...props }: BubbleProps) {
  return (
    <div data-slot="bubble" data-variant={variant} data-align={align} className={`${root} ${className}`} {...props} />
  );
}

const content = cx(
  'w-fit max-w-full min-w-0 overflow-hidden rounded-(--shape-bubble-container) border border-transparent px-12 py-8 text-p2 wrap-break-word group-data-[align=end]/bubble:self-end',
  'group-data-[variant=default]/bubble:bg-accent group-data-[variant=default]/bubble:text-on-color',
  'group-data-[variant=secondary]/bubble:bg-fill-secondary group-data-[variant=secondary]/bubble:text-primary',
  'group-data-[variant=muted]/bubble:bg-fill-tertiary group-data-[variant=muted]/bubble:text-primary',
  'group-data-[variant=tinted]/bubble:bg-fill-selected group-data-[variant=tinted]/bubble:text-primary',
  'group-data-[variant=outline]/bubble:border-secondary group-data-[variant=outline]/bubble:bg-primary group-data-[variant=outline]/bubble:text-primary',
  'group-data-[variant=ghost]/bubble:rounded-none group-data-[variant=ghost]/bubble:p-0 group-data-[variant=ghost]/bubble:text-primary',
  'group-data-[variant=destructive]/bubble:bg-status-danger-subtle group-data-[variant=destructive]/bubble:text-status-danger',
  // Pressable bubbles (`render={<button />}` or `<a />`): state layer and focus ring, no layout change.
  '[&:is(button,a)]:cursor-default [&:is(button,a)]:text-left [&:is(button,a)]:outline-none [&:is(button,a)]:transition-[background-color] [&:is(button,a)]:duration-(--duration-fast) [&:is(button,a)]:hover:state-hover [&:is(button,a)]:active:state-pressed [&:is(button,a)]:focus-visible:focus-ring',
);

export interface BubbleContentProps extends ComponentPropsWithoutRef<'div'> {
  /** Render as another element, for example `<button type="button" />` or `<a href="..." />`. Its props are merged. */
  render?: ReactElement<{ className?: string }>;
}

export function BubbleContent({ render, className = '', ...props }: BubbleContentProps) {
  const cls = `${content} ${className}`;
  if (isValidElement(render))
    return cloneElement(render, {
      ...props,
      className: `${cls} ${render.props.className ?? ''}`,
      'data-slot': 'bubble-content',
    } as object);
  return <div data-slot="bubble-content" className={cls} {...props} />;
}

export interface BubbleReactionsProps extends ComponentPropsWithoutRef<'div'> {
  side?: 'top' | 'bottom';
  align?: 'start' | 'end';
}

/** Reactions pill overlapping the bubble edge: 12 px from the aligned edge, 75% outside. A 3 px ring in the page colour cuts it out of the bubble. */
export function BubbleReactions({ side = 'bottom', align = 'end', className = '', ...props }: BubbleReactionsProps) {
  const pos = `${side === 'top' ? 'top-0 -translate-y-3/4' : 'bottom-0 translate-y-3/4'} ${align === 'start' ? 'left-12' : 'right-12'}`;
  return (
    <div
      data-slot="bubble-reactions"
      data-side={side}
      data-align={align}
      className={`absolute z-1 flex w-fit shrink-0 items-center justify-center gap-4 rounded-(--shape-bubble-reactions) bg-tertiary px-8 py-2 text-p2 shadow-[0_0_0_3px_var(--background-color-primary)] has-[button]:p-0 ${pos} ${className}`}
      {...props}
    />
  );
}
