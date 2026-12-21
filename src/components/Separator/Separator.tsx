import { Separator as AriaSeparator, type SeparatorProps as AriaSeparatorProps } from 'react-aria-components';

export type SeparatorVariant = 'default' | 'secondary' | 'tertiary';

export interface SeparatorProps extends AriaSeparatorProps {
  variant?: SeparatorVariant;
  /** Purely visual line: hidden from assistive technology. */
  isDecorative?: boolean;
}

// Token per level: border/primary, border/secondary, bg/secondary. Orientation sets the 1 px thickness.
const variants: Record<SeparatorVariant, string> = {
  default: 'bg-(--border-color-primary)',
  secondary: 'bg-(--border-color-secondary)',
  tertiary: 'bg-secondary',
};

export function Separator({
  variant = 'default',
  orientation = 'horizontal',
  isDecorative,
  className = '',
  ...props
}: SeparatorProps & { className?: string }) {
  const cn = `shrink-0 ${orientation === 'vertical' ? 'w-1 self-stretch' : 'h-1 w-full'} ${variants[variant]} ${className}`;
  return isDecorative ? (
    <div role="none" className={cn} />
  ) : (
    <AriaSeparator {...props} orientation={orientation} className={cn} />
  );
}
