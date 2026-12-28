import type { ReactNode } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps, composeRenderProps } from 'react-aria-components';
import { cx } from '../../utils/cx';
import { ellipsis } from '../../utils/label';

export type FabVariant = 'primary' | 'secondary' | 'surface';
export type FabSize = 'sm' | 'md' | 'lg';

export interface FabProps extends Omit<AriaButtonProps, 'children'> {
  variant?: FabVariant;
  size?: FabSize;
  /** Figma "Icon" swap. */
  icon: ReactNode;
  /** Figma "Label": makes it an extended FAB. Without it the FAB is icon only and needs `aria-label`. */
  children?: ReactNode;
  /** Figma "Notification": shows a dot. Describe it with `aria-describedby`. */
  badge?: boolean;
}

const variants: Record<FabVariant, string> = {
  primary: 'bg-accent text-on-color data-hovered:bg-state-accent-hover data-pressed:bg-state-accent-pressed',
  secondary: 'bg-tertiary text-primary data-hovered:state-hover data-pressed:state-pressed',
  surface: 'bg-overlay text-primary data-hovered:state-hover data-pressed:state-pressed',
};

const sizes: Record<FabSize, string> = {
  sm: 'h-40 min-w-40 p-8 text-p2 font-medium rounded-(--shape-fab-container-sm) [&_svg]:shrink-0 [&_svg]:size-20',
  md: 'h-56 min-w-56 p-16 text-p1 font-medium rounded-(--shape-fab-container-md) [&_svg]:shrink-0 [&_svg]:size-24',
  lg: 'h-72 min-w-72 p-20 text-p1 font-medium rounded-(--shape-fab-container-lg) [&_svg]:shrink-0 [&_svg]:size-32',
};

// An extended FAB: the text side gets 4 px more than the icon side, so they look equal.
const labelPadding: Record<FabSize, string> = { sm: 'pe-12', md: 'pe-20', lg: 'pe-24' };

export function Fab({ variant = 'primary', size = 'md', icon, children, badge, className, ...props }: FabProps) {
  return (
    <AriaButton
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'relative inline-flex max-w-full shrink-0 cursor-default items-center justify-center gap-8 whitespace-nowrap outline-none shadow-3',
          'transition-[background-color,box-shadow,scale] duration-(--duration-fast) ease-standard press-scale',
          'data-hovered:shadow-4 data-focus-visible:focus-ring data-disabled:opacity-50 data-disabled:shadow-none',
          variants[variant],
          sizes[size],
          children ? labelPadding[size] : '',
          cn,
        ),
      )}
    >
      {icon}
      {ellipsis(children)}
      {badge && (
        <span aria-hidden className="absolute top-4 right-4 size-10 rounded-full bg-status-danger forced-edge" />
      )}
    </AriaButton>
  );
}
