import { ColorArea as AriaColorArea, type ColorAreaProps as AriaColorAreaProps } from 'react-aria-components';
import { ColorThumb } from '../ColorSlider/ColorSlider';

export interface ColorAreaProps extends Omit<AriaColorAreaProps, 'className' | 'style' | 'children'> {
  /** Size and layout; the Figma default is a 240 px square. */
  className?: string;
}

/** Figma Color Area. `value` carries the hue (Figma "Hue"); `xChannel` / `yChannel` default to saturation and brightness. */
export function ColorArea({ className, colorSpace = 'hsb', xChannel = 'saturation', yChannel = 'brightness', ...props }: ColorAreaProps) {
  // The area is inset by half the thumb (24 px) so the thumb never leaves the box. The backdrop paints the colour field over the
  // whole box with stops at that inset, so the colour under the thumb matches the value and the margin extends the edge colour.
  const exact = colorSpace === 'hsb' && xChannel === 'saturation' && yChannel === 'brightness';
  return (
    <div className={`box-border rounded-(--shape-color-area-container) p-12 ${className ?? 'size-240'}`}>
      <AriaColorArea
        {...props}
        colorSpace={colorSpace}
        xChannel={xChannel}
        yChannel={yChannel}
        className="size-full data-disabled:opacity-50"
      >
        {({ state }) => (
          <>
            <div
              aria-hidden
              className={`absolute -inset-12 rounded-(--shape-color-area-container) shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--noda-neutral-900)_10%,transparent)] ${exact ? '' : '[background-blend-mode:inherit] [background:inherit]'}`}
              style={exact ? {
                // Colour-field math (not theme colours): black/white ramps over the pure hue, as React Aria draws it.
                background: `linear-gradient(to top, #000 12px, transparent calc(100% - 12px)), linear-gradient(to right, #fff 12px, hsl(${state.value.toFormat('hsb').getChannelValue('hue')} 100% 50%) calc(100% - 12px))`,
              } : undefined}
            />
            <ColorThumb />
          </>
        )}
      </AriaColorArea>
    </div>
  );
}
