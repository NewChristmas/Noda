import { createContext, useContext, type ReactNode } from 'react';
import {
  ColorSwatchPicker as AriaColorSwatchPicker,
  ColorSwatchPickerItem as AriaColorSwatchPickerItem,
  parseColor,
  type ColorSwatchPickerItemProps as AriaItemProps,
  type ColorSwatchPickerProps as AriaPickerProps,
} from 'react-aria-components';
import { ColorSwatch, type ColorSwatchShape, type ColorSwatchSize } from '../ColorSwatch/ColorSwatch';

export interface ColorSwatchPickerProps extends Omit<AriaPickerProps, 'className' | 'style' | 'children' | 'layout'> {
  /** Figma "Layout": `stack` is one row, `grid` wraps at 6 per row. */
  layout?: 'stack' | 'grid';
  /** Figma "Shape" (ColorSwatch shape). */
  shape?: ColorSwatchShape;
  /** Figma "Size": sm 16, md 24, lg 32. */
  size?: ColorSwatchSize;
  /** `ColorSwatchPicker.Item`s. */
  children?: ReactNode;
  className?: string;
}

const Look = createContext<{ shape: ColorSwatchShape; size: ColorSwatchSize }>({ shape: 'circle', size: 'md' });

const layouts = {
  stack: { sm: 'flex flex-wrap gap-8', md: 'flex flex-wrap gap-8', lg: 'flex flex-wrap gap-8' },
  grid: { sm: 'grid grid-cols-6 gap-8', md: 'grid grid-cols-6 gap-12', lg: 'grid grid-cols-6 gap-12' },
};
const squareRadius = {
  sm: 'rounded-(--shape-color-swatch-container-sm)',
  md: 'rounded-(--shape-color-swatch-container-md)',
  lg: 'rounded-(--shape-color-swatch-container-lg)',
};
const boxes = { sm: 'size-16', md: 'size-24', lg: 'size-32' };

function ColorSwatchPickerRoot({
  layout = 'stack',
  shape = 'circle',
  size = 'md',
  className,
  ...props
}: ColorSwatchPickerProps) {
  return (
    <Look.Provider value={{ shape, size }}>
      <AriaColorSwatchPicker
        {...props}
        layout={layout}
        className={`${layouts[layout][size]} w-fit ${className ?? ''}`}
      />
    </Look.Provider>
  );
}

export interface ColorSwatchPickerItemProps extends Omit<AriaItemProps, 'className' | 'style' | 'children'> {
  /** Human name read by screen readers (“Ocean blue”); defaults to the name React Aria derives from the colour. */
  colorName?: string;
}

/** Figma "Swatch": selected = 2 px text/primary ring outside a 2 px gap; focus uses the focus ring instead. */
function Item({ colorName, ...props }: ColorSwatchPickerItemProps) {
  const { shape, size } = useContext(Look);
  // Swatches have no outline, except very light or translucent colours, which would vanish on a light surface (3:1 for UI).
  const c = typeof props.color === 'string' ? parseColor(props.color) : props.color;
  const faint = c.getChannelValue('alpha') < 1 || c.toFormat('hsl').getChannelValue('lightness') > 85;
  return (
    <AriaColorSwatchPickerItem
      {...props}
      aria-label={colorName}
      className={({ isFocusVisible, isSelected }) =>
        `group/item hit-area block cursor-default outline-none transition-[box-shadow,scale] duration-(--duration-fast) ease-standard press-scale motion-reduce:transition-none ${boxes[size]} ${shape === 'circle' ? 'rounded-full' : squareRadius[size]} data-disabled:cursor-not-allowed ${
          isFocusVisible
            ? 'focus-ring'
            : isSelected
              ? 'shadow-[0_0_0_2px_var(--background-color-primary),0_0_0_4px_var(--border-color-selected)] forced-focus'
              : ''
        }`
      }
    >
      <ColorSwatch shape={shape} size={size} className={faint ? undefined : 'after:border-0!'} />
    </AriaColorSwatchPickerItem>
  );
}

/** Figma Color Swatch Picker: a single-choice set of swatches. Use `<ColorSwatchPicker.Item color="#0071c3" colorName="Blue" />`. */
export const ColorSwatchPicker = Object.assign(ColorSwatchPickerRoot, { Item });
