import { ColorArea as AriaColorArea, type ColorAreaProps as AriaColorAreaProps } from 'react-aria-components';
import { ColorThumb } from '../ColorSlider/ColorSlider';

export interface ColorAreaProps extends Omit<AriaColorAreaProps, 'className' | 'style' | 'children'> {
  /** Size and layout; the Figma default is a 240 px square. */
  className?: string;
}

type Channel = NonNullable<AriaColorAreaProps['xChannel']>;
// Channels each colour space has, with the default x / y pair first. A channel from another space would throw.
const channels: Record<string, Channel[]> = {
  hsb: ['saturation', 'brightness', 'hue'],
  hsl: ['saturation', 'lightness', 'hue'],
  rgb: ['red', 'green', 'blue'],
};

/** Figma Color Area. `value` carries the hue (Figma "Hue"); `xChannel` / `yChannel` default to the space's first two channels (saturation and brightness in hsb). */
export function ColorArea({ className, colorSpace = 'hsb', xChannel: x, yChannel: y, ...props }: ColorAreaProps) {
  const own = channels[colorSpace] ?? channels.hsb;
  const xChannel = x && own.includes(x) ? x : own[0];
  const yChannel = y && own.includes(y) && y !== xChannel ? y : own.find((c) => c !== xChannel)!;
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
              style={
                exact
                  ? {
                      // Colour-field math (not theme colours): black/white ramps over the pure hue, as React Aria draws it.
                      background: `linear-gradient(to top, #000 12px, transparent calc(100% - 12px)), linear-gradient(to right, #fff 12px, hsl(${state.value.toFormat('hsb').getChannelValue('hue')} 100% 50%) calc(100% - 12px))`,
                    }
                  : undefined
              }
            />
            <ColorThumb />
          </>
        )}
      </AriaColorArea>
    </div>
  );
}
