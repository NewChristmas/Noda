import type { ReactNode } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components';
import { cx } from '../../utils/cx';

export type QuickActionsVariant = 'tile' | 'round';

export interface QuickActionsProps {
  /** `tile`: filled tiles with the icon above the label. `round`: a round icon button with the label below. */
  variant?: QuickActionsVariant;
  /** Tiles only: icons sit on a solid disc, so they stand out on a colourful surface. */
  solidIcons?: boolean;
  /** Name of the group, for example "Account actions". */
  'aria-label'?: string;
  /** `QuickAction`s. They share the width equally. */
  children: ReactNode;
  className?: string;
}

/** A row of the main actions on a screen: top up, send, exchange. Each action takes an equal share of the width. */
export function QuickActions({
  variant = 'tile',
  solidIcons = false,
  'aria-label': label,
  children,
  className = '',
}: QuickActionsProps) {
  return (
    <div
      role="group"
      aria-label={label}
      data-variant={variant}
      data-solid={(solidIcons && variant === 'tile') || undefined}
      className={`group/qa grid auto-cols-fr grid-flow-col ${variant === 'tile' ? 'gap-8' : 'gap-4'} ${className}`}
    >
      {children}
    </div>
  );
}

export interface QuickActionProps extends Omit<AriaButtonProps, 'children' | 'className'> {
  icon: ReactNode;
  /** The label: one or two short words. */
  children: ReactNode;
  className?: string;
}

/** One action of `QuickActions`. On press the tile squeezes and the icon dips. */
export function QuickAction({ icon, children, className = '', ...props }: QuickActionProps) {
  return (
    <AriaButton
      {...props}
      className={cx(
        'group/action flex min-w-0 cursor-default flex-col items-center gap-8 text-center outline-none press-scale',
        'transition-[scale,background-color,opacity] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
        'data-focus-visible:focus-ring data-disabled:opacity-50',
        // Tile: the whole tile is the surface.
        'group-data-[variant=tile]/qa:rounded-(--shape-card-container) group-data-[variant=tile]/qa:bg-(--quick-action-surface,var(--background-color-secondary)) group-data-[variant=tile]/qa:px-8 group-data-[variant=tile]/qa:py-12',
        'group-data-[variant=tile]/qa:data-hovered:bg-state-hover group-data-[variant=tile]/qa:data-pressed:bg-state-pressed',
        'group-data-[variant=round]/qa:rounded-12 group-data-[variant=round]/qa:py-4',
        className,
      )}
    >
      <span
        aria-hidden
        className={cx(
          'flex shrink-0 items-center justify-center text-icon-primary transition-[translate,background-color] duration-(--duration-fast) ease-standard motion-reduce:transition-none [&_svg]:size-20',
          'group-data-pressed/action:translate-y-1',
          'group-data-[variant=tile]/qa:size-24',
          'group-data-solid/qa:size-28 group-data-solid/qa:rounded-full group-data-solid/qa:bg-inverse group-data-solid/qa:text-icon-inverse group-data-solid/qa:[&_svg]:size-16',
          'group-data-[variant=round]/qa:size-48 group-data-[variant=round]/qa:rounded-full group-data-[variant=round]/qa:bg-(--quick-action-surface,var(--background-color-secondary))',
          'group-data-[variant=round]/qa:group-data-hovered/action:bg-state-hover group-data-[variant=round]/qa:group-data-pressed/action:bg-state-pressed',
        )}
      >
        {icon}
      </span>
      <span className="w-full truncate text-p3 font-medium text-primary group-data-disabled/action:text-disabled">
        {children}
      </span>
    </AriaButton>
  );
}
