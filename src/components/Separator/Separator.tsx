import type { ReactNode } from 'react';
import { Separator as AriaSeparator, type SeparatorProps as AriaSeparatorProps } from 'react-aria-components';
import { cx } from '../../utils/cx';

export type SeparatorVariant = 'default' | 'secondary' | 'tertiary';
export type SeparatorAlign = 'center' | 'start';

export interface SeparatorProps extends AriaSeparatorProps {
  variant?: SeparatorVariant;
  /** Purely visual line: hidden from assistive technology. */
  isDecorative?: boolean;
  /** Content on the line: a word such as "or", a small Button or a group of buttons. */
  children?: ReactNode;
  /** Where the content sits: between two lines, or at the start with one line after it. */
  align?: SeparatorAlign;
}

// Token per level: border/primary, border/secondary, bg/secondary. Orientation sets the 1 px thickness.
const variants: Record<SeparatorVariant, string> = {
  default: 'bg-(--border-color-primary)',
  secondary: 'bg-(--border-color-secondary)',
  // In Windows high contrast bg/secondary is the page color, so the line takes the border color.
  tertiary: 'bg-secondary forced-colors:bg-(--border-color-primary)',
};

export function Separator({
  variant = 'default',
  orientation = 'horizontal',
  isDecorative,
  align = 'center',
  children,
  className = '',
  ...props
}: SeparatorProps & { className?: string }) {
  const isVertical = orientation === 'vertical';
  const hasContent = children != null && children !== false && children !== '';

  if (hasContent) {
    // Screen readers skip whatever is inside role="separator", so here only the lines are decorative and the content stays
    // readable and clickable.
    const { elementType: _, slot, ...rest } = props;
    const line = (
      <div aria-hidden className={cx('flex-1', isVertical ? 'min-h-16 w-1' : 'h-1 min-w-16', variants[variant])} />
    );
    return (
      <div
        {...rest}
        slot={slot ?? undefined}
        className={cx(
          'flex items-center gap-12 text-p2 text-secondary',
          isVertical ? 'shrink-0 flex-col self-stretch' : 'w-full',
          className,
        )}
      >
        {align === 'center' && line}
        <div
          className={cx(
            'flex min-w-0 flex-wrap items-center justify-center gap-8',
            align === 'center' && 'text-center',
          )}
        >
          {typeof children === 'string' ? <span className="min-w-0 break-words">{children}</span> : children}
        </div>
        {line}
      </div>
    );
  }

  // border-0: a horizontal line is an <hr>, whose own 1 px border would cover the color of the variant.
  const cn = `shrink-0 border-0 ${isVertical ? 'w-1 self-stretch' : 'h-1 w-full'} ${variants[variant]} ${className}`;
  return isDecorative ? (
    <div role="none" className={cn} />
  ) : (
    <AriaSeparator {...props} orientation={orientation} className={cn} />
  );
}
