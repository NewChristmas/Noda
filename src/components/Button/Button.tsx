import { isValidElement } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps, composeRenderProps } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../../utils/cx';
import { iconInset } from '../../utils/iconInset';
import { ellipsis, flatten } from '../../utils/label';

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
  secondary:
    'bg-(--fill-tertiary,var(--background-color-tertiary)) text-primary data-hovered:state-hover data-pressed:state-pressed',
  tertiary:
    'bg-(--fill-secondary,var(--background-color-secondary)) text-primary data-hovered:state-hover data-pressed:state-pressed',
  outline:
    'border border-strong text-primary data-hovered:border-strong-hover data-hovered:bg-state-hover data-pressed:border-strong-hover data-pressed:bg-state-pressed',
  ghost: 'text-primary data-hovered:bg-state-hover data-pressed:bg-state-pressed',
  danger: 'bg-status-danger text-on-color data-hovered:bg-state-danger-hover data-pressed:bg-state-danger-pressed',
  'danger-soft': 'bg-status-danger-subtle text-status-danger data-hovered:state-hover data-pressed:state-pressed',
};

const sizes: Record<ButtonSize, { root: string; icon: number }> = {
  sm: { root: 'h-32 px-12 gap-4 text-p2 font-medium [&_svg]:shrink-0 [&_svg]:size-16', icon: 16 },
  md: { root: 'h-40 px-16 gap-8 text-p2 font-medium [&_svg]:shrink-0 [&_svg]:size-20', icon: 20 },
  lg: { root: 'h-48 px-20 gap-8 text-p1 font-medium [&_svg]:shrink-0 [&_svg]:size-20', icon: 20 },
};

export function Button({ variant = 'primary', size = 'md', fullWidth, className, children, ...props }: ButtonProps) {
  const t = useMessages();
  return (
    <AriaButton
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'inline-flex max-w-full shrink-0 cursor-default items-center justify-center whitespace-nowrap rounded-(--shape-button-container) outline-none',
          'transition-[background-color,border-color,box-shadow,scale] duration-(--duration-fast) ease-standard press-scale',
          'data-focus-visible:focus-ring data-disabled:opacity-50',
          variants[variant],
          sizes[size].root,
          iconInset[size],
          fullWidth ? 'w-full' : '',
          cn,
        ),
      )}
    >
      {composeRenderProps(children, (kids, { isPending }) => {
        if (!isPending) return ellipsis(kids);
        // Pending: the spinner takes the place of a leading icon (the first child, if it is an element, not text).
        const [first, ...rest] = flatten(kids);
        return (
          <>
            <span data-icon className="inline-flex shrink-0 enter-pop">
              <Spinner size={sizes[size].icon} aria-label={t('common.pending')} />
            </span>
            {ellipsis(isValidElement(first) ? rest : [first, ...rest])}
          </>
        );
      })}
    </AriaButton>
  );
}
