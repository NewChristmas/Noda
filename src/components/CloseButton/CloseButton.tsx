import type { ReactNode } from 'react';
import { X } from 'lucevias';
import { Button as AriaButton, type ButtonProps as AriaButtonProps, composeRenderProps } from 'react-aria-components';
import { cx } from '../../utils/cx';

export type CloseButtonSize = 'sm' | 'md' | 'lg';

export interface CloseButtonProps extends Omit<AriaButtonProps, 'children'> {
  size?: CloseButtonSize;
  /** Figma "Icon" swap: replaces the default × icon. */
  children?: ReactNode;
  'aria-label': string;
}

const sizes: Record<CloseButtonSize, string> = {
  sm: 'size-24 [&_svg]:size-16',
  md: 'size-32 [&_svg]:size-20',
  lg: 'size-40 [&_svg]:size-20',
};

export function CloseButton({ size = 'md', className, children, ...props }: CloseButtonProps) {
  return (
    <AriaButton
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'hit-area inline-flex shrink-0 cursor-default items-center justify-center rounded-(--shape-close-button-container) text-icon-secondary outline-none',
          'transition-[background-color,box-shadow,scale] duration-(--duration-fast) ease-standard press-scale',
          'data-hovered:bg-state-hover data-pressed:bg-state-pressed data-focus-visible:focus-ring data-disabled:opacity-50',
          sizes[size],
          cn,
        ),
      )}
    >
      {children ?? <X aria-hidden weight="light" />}
    </AriaButton>
  );
}
