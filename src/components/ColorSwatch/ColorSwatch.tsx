import { ColorSwatch as AriaColorSwatch, type ColorSwatchProps as AriaColorSwatchProps } from 'react-aria-components';
import { cx } from '../../utils/cx';

export type ColorSwatchShape = 'circle' | 'square';
export type ColorSwatchSize = 'sm' | 'md' | 'lg';

export interface ColorSwatchProps extends Omit<AriaColorSwatchProps, 'className' | 'style'> {
  /** Figma "Shape". */
  shape?: ColorSwatchShape;
  /** Figma "Size": sm 16, md 24, lg 32. */
  size?: ColorSwatchSize;
  /** Figma "State = disabled": washes the swatch out. Inside a Color Swatch Picker the item sets this. */
  isDisabled?: boolean;
  className?: string;
}

/** Checkerboard behind transparent colours: border/secondary squares on bg/primary, drawn with CSS. Used as the last background layer. */
export const checkerboard = (px = 8) =>
  `repeating-conic-gradient(var(--border-color-secondary) 0 25%, transparent 0 50%) 0 0 / ${px}px ${px}px var(--background-color-primary)`;

const sizes: Record<ColorSwatchSize, { box: string; square: string }> = {
  sm: { box: 'size-16', square: 'rounded-(--shape-color-swatch-container-sm)' },
  md: { box: 'size-24', square: 'rounded-(--shape-color-swatch-container-md)' },
  lg: { box: 'size-32', square: 'rounded-(--shape-color-swatch-container-lg)' },
};

/**
 * Figma Color Swatch. The colour comes from `color` (any CSS colour string or React Aria Color, alpha included).
 * Hover/selected/focus come from the parent `ColorSwatchPicker.Item` (`group/item`).
 */
export function ColorSwatch({ shape = 'circle', size = 'md', isDisabled, className, ...props }: ColorSwatchProps) {
  const s = sizes[size];
  return (
    <AriaColorSwatch
      {...props}
      data-disabled={isDisabled || undefined}
      className={cx(
        'relative block shrink-0',
        s.box,
        shape === 'circle' ? 'rounded-full' : s.square,
        // 1 px inner ring keeps light colours visible on white; the overlay is the hover / disabled state layer.
        'after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-strong/80',
        'before:absolute before:inset-0 before:rounded-[inherit] before:bg-state-hover before:opacity-0 group-data-hovered/item:before:opacity-100',
        'data-disabled:before:bg-primary data-disabled:before:opacity-45 group-data-disabled/item:before:bg-primary group-data-disabled/item:before:opacity-45',
        className,
      )}
      style={({ defaultStyle, color }) => {
        const css = color.toString('css');
        return {
          ...defaultStyle,
          backgroundColor: undefined,
          background: `linear-gradient(${css}, ${css}), ${checkerboard(size === 'sm' ? 4 : 8)}`,
        };
      }}
    />
  );
}
