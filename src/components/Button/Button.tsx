import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps, composeRenderProps } from 'react-aria-components';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../../utils/cx';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'outline' | 'ghost' | 'danger' | 'danger-soft';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends AriaButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Figma "Full width": stretch to the container. */
  fullWidth?: boolean;
}

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-color data-hovered:bg-state-accent-hover data-pressed:bg-state-accent-pressed',
  secondary: 'bg-tertiary text-primary data-hovered:state-hover data-pressed:state-pressed',
  tertiary: 'bg-secondary text-primary data-hovered:state-hover data-pressed:state-pressed',
  outline:
    'border border-strong text-primary data-hovered:border-strong-hover data-hovered:bg-state-hover data-pressed:border-strong-hover data-pressed:bg-state-pressed',
  ghost: 'text-primary data-hovered:bg-state-hover data-pressed:bg-state-pressed',
  danger: 'bg-status-danger text-on-color data-hovered:bg-state-danger-hover data-pressed:bg-state-danger-pressed',
  'danger-soft': 'bg-status-danger-subtle text-status-danger data-hovered:state-hover data-pressed:state-pressed',
};

const sizes: Record<ButtonSize, { root: string; icon: number }> = {
  sm: { root: 'h-32 px-12 gap-4 text-p2 font-medium [&_svg]:size-16', icon: 16 },
  md: { root: 'h-40 px-16 gap-8 text-p2 font-medium [&_svg]:size-20', icon: 20 },
  lg: { root: 'h-48 px-20 gap-8 text-p1 font-medium [&_svg]:size-20', icon: 20 },
};

// Children as a flat list, with fragments unwrapped (`<>{icon}Label</>` is one element otherwise).
const flatten = (node: ReactNode): ReactNode[] =>
  Children.toArray(node).flatMap((c) =>
    isValidElement<{ children?: ReactNode }>(c) && c.type === Fragment ? flatten(c.props.children) : [c],
  );

export function Button({ variant = 'primary', size = 'md', fullWidth, className, children, ...props }: ButtonProps) {
  return (
    <AriaButton
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'inline-flex shrink-0 cursor-default items-center justify-center whitespace-nowrap rounded-(--shape-button-container) outline-none',
          'transition-[background-color,border-color,box-shadow,scale] duration-(--duration-fast) ease-standard press-scale',
          'data-focus-visible:focus-ring data-disabled:opacity-50',
          variants[variant],
          sizes[size].root,
          fullWidth ? 'w-full' : '',
          cn,
        ),
      )}
    >
      {composeRenderProps(children, (kids, { isPending }) => {
        if (!isPending) return kids;
        // Pending: the spinner takes the place of a leading icon (the first child, if it is an element, not text).
        const [first, ...rest] = flatten(kids);
        return (
          <>
            <span className="inline-flex enter-pop">
              <Spinner size={sizes[size].icon} aria-label="Pending" />
            </span>
            {isValidElement(first) ? rest : [first, ...rest]}
          </>
        );
      })}
    </AriaButton>
  );
}
