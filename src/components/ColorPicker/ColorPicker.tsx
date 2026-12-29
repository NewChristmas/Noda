import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  Button as AriaButton,
  ColorPicker as AriaColorPicker,
  Dialog as AriaDialog,
  DialogTrigger,
  parseColor,
  type Color,
} from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { ColorArea } from '../ColorArea/ColorArea';
import { ColorField, ColorFieldSwatch, type ColorFieldProps } from '../ColorField/ColorField';
import { ColorSlider } from '../ColorSlider/ColorSlider';
import { ColorSwatchPicker } from '../ColorSwatchPicker/ColorSwatchPicker';
import { PopoverSurface } from '../Popover/Popover';

export type ColorPickerSwatch = string | { color: string; name: string };

/** Figma presets: the brand blue and seven 500-level colours; the first matches the default value. Colour data, not styling. */
export const defaultSwatches: ColorPickerSwatch[] = [
  { color: '#0a6cd6', name: 'Blue' },
  { color: '#008622', name: 'Green' },
  { color: '#af4e00', name: 'Orange' },
  { color: '#cb173c', name: 'Red' },
  { color: '#8346d1', name: 'Purple' },
  { color: '#00835e', name: 'Teal' },
  { color: '#1e293b', name: 'Slate' },
  { color: '#ffffff', name: 'White' },
];

export interface ColorPickerProps
  extends Pick<
    ColorFieldProps,
    | 'label'
    | 'labelInfo'
    | 'description'
    | 'errorMessage'
    | 'isSuccess'
    | 'successMessage'
    | 'isOptional'
    | 'isRequired'
    | 'isInvalid'
    | 'isDisabled'
    | 'variant'
    | 'className'
  > {
  /** Figma "Size": sm 32, md 40, lg 48 (the field height). */
  size?: ColorFieldProps['size'];
  /** Figma "Color Field value": a hex string or React Aria Color. */
  value?: string | Color;
  defaultValue?: string | Color;
  onChange?: (color: Color) => void;
  /** Figma "Open". */
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  /** Figma "Color Area · sliders": hide the opacity slider when transparency is not supported. */
  showAlpha?: boolean;
  /** Figma "Swatches": presets, or `false` for none. */
  swatches?: ColorPickerSwatch[] | false;
  children?: ReactNode;
}

// The names of `defaultSwatches`, in the same order.
const swatchNames = [
  'colorPicker.blue',
  'colorPicker.green',
  'colorPicker.orange',
  'colorPicker.red',
  'colorPicker.purple',
  'colorPicker.teal',
  'colorPicker.slate',
  'colorPicker.white',
] as const;

const toColor = (v: string | Color) => (typeof v === 'string' ? parseColor(v) : v);

/** Figma Color Picker: a Color Field whose swatch opens a popover with the area, hue and opacity sliders and presets. Escape restores the colour the popover opened with. */
export function ColorPicker({
  size = 'md',
  value,
  defaultValue = '#0A6CD6',
  onChange,
  isOpen,
  defaultOpen,
  onOpenChange,
  showAlpha = true,
  swatches = defaultSwatches,
  isDisabled,
  children,
  ...field
}: ColorPickerProps) {
  const t = useMessages();
  const [inner, setInner] = useState(() => toColor(defaultValue));
  const color = value === undefined ? inner : toColor(value);
  const set = (c: Color) => {
    if (value === undefined) setInner(c);
    onChange?.(c);
  };
  const before = useRef(color);
  const fieldRef = useRef<HTMLDivElement>(null);
  return (
    <AriaColorPicker value={color} onChange={set}>
      <DialogTrigger
        isOpen={isOpen}
        defaultOpen={defaultOpen}
        onOpenChange={(open) => {
          if (open) before.current = color;
          onOpenChange?.(open);
        }}
      >
        <ColorField
          {...field}
          ref={fieldRef}
          size={size}
          isDisabled={isDisabled}
          startContent={
            <AriaButton
              isDisabled={isDisabled}
              aria-label={t('colorPicker.pick')}
              className="hit-area ms-(--edge-swatch) rounded-(--shape-color-swatch-container-sm) outline-none data-focus-visible:focus-ring [&>*]:ms-0!"
            >
              <ColorFieldSwatch size={size} />
            </AriaButton>
          }
        />
        <PopoverSurface
          triggerRef={fieldRef}
          placement="bottom start"
          showArrow={false}
          className="rounded-(--shape-color-picker-popover)!"
        >
          <AriaDialog aria-label={t('colorPicker.color')} className="flex w-280 flex-col gap-16 p-16 outline-none">
            <div
              className="contents"
              onKeyDown={(e: KeyboardEvent) => {
                if (e.key === 'Escape') set(before.current);
              }}
            >
              <ColorArea className="h-200 w-full" />
              <div className="flex flex-col gap-8 px-8">
                <ColorSlider colorSpace="hsb" channel="hue" />
                {showAlpha && <ColorSlider colorSpace="hsb" channel="alpha" />}
              </div>
              {swatches && (
                <ColorSwatchPicker aria-label={t('colorPicker.presets')} className="w-full">
                  {swatches.map((s, i) => {
                    const { color: c, name } = typeof s === 'string' ? { color: s, name: undefined } : s;
                    return (
                      <ColorSwatchPicker.Item
                        key={c}
                        color={c}
                        colorName={swatches === defaultSwatches ? t(swatchNames[i]) : name}
                      />
                    );
                  })}
                </ColorSwatchPicker>
              )}
              {children}
            </div>
          </AriaDialog>
        </PopoverSurface>
      </DialogTrigger>
    </AriaColorPicker>
  );
}
