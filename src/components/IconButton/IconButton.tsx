import type { ReactNode } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps, composeRenderProps } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../../utils/cx';

export type IconButtonVariant =
  'primary' | 'secondary' | 'tertiary' | 'outline' | 'ghost' | 'danger' | 'danger-soft' | 'glass';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps extends Omit<AriaButtonProps, 'children'> {
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  icon: ReactNode;
  'aria-label': string;
  /** A dot in the corner: something new is waiting. Say it in `aria-label` too: "Notifications, 3 new". */
  dot?: boolean;
}

const variants: Record<IconButtonVariant, string> = {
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
  glass: 'glass text-primary data-hovered:state-hover data-pressed:state-pressed',
};

const sizes: Record<IconButtonSize, { root: string; icon: number }> = {
  sm: { root: 'size-32 [&_svg]:size-16', icon: 16 },
  md: { root: 'size-40 [&_svg]:size-20', icon: 20 },
  lg: { root: 'size-48 [&_svg]:size-24', icon: 24 },
};

export function IconButton({ variant = 'primary', size = 'md', icon, dot, className, ...props }: IconButtonProps) {
  const t = useMessages();
  return (
    <AriaButton
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'inline-flex shrink-0 cursor-default items-center justify-center rounded-(--shape-icon-button-container) outline-none',
          'transition-[background-color,border-color,box-shadow,scale] duration-(--duration-fast) ease-standard press-scale',
          'data-focus-visible:focus-ring data-disabled:opacity-50',
          variants[variant],
          sizes[size].root,
          dot && 'relative',
          cn,
        ),
      )}
    >
      {({ isPending }) =>
        isPending ? (
          <span className="inline-flex enter-pop">
            <Spinner size={sizes[size].icon} aria-label={t('common.pending')} />
          </span>
        ) : (
          <>
            {icon}
            {dot && (
              <span
                aria-hidden
                className={cx(
                  'absolute size-10 rounded-full bg-status-danger enter-pop',
                  // Without a visible surface the dot sits on the icon, not on an invisible corner.
                  variant === 'ghost' ? 'end-[calc(50%-14px)] top-[calc(50%-14px)]' : 'end-0 top-0',
                )}
              />
            )}
          </>
        )
      }
    </AriaButton>
  );
}
