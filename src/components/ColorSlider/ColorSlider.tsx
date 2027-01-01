import type { ReactNode } from 'react';
import {
  ColorSlider as AriaColorSlider,
  ColorThumb as AriaColorThumb,
  SliderOutput,
  SliderTrack,
  parseColor,
  type ColorSliderProps as AriaColorSliderProps,
  type ColorThumbProps as AriaColorThumbProps,
} from 'react-aria-components';
import { Label } from '../Label/Label';
import { checkerboard } from '../ColorSwatch/ColorSwatch';

export type ColorSliderChannel = 'hue' | 'saturation' | 'lightness' | 'alpha';

export interface ColorSliderProps
  extends Omit<AriaColorSliderProps, 'className' | 'style' | 'children' | 'orientation' | 'channel'> {
  /** Figma "Channel". Others (red, green, blue, brightness) also work with the matching `colorSpace`. */
  channel: ColorSliderChannel | NonNullable<AriaColorSliderProps['channel']>;
  /** Figma "Label". Without one the slider is named after its channel. */
  label?: ReactNode;
  /** Figma "Output": the channel value next to the label. */
  showValue?: boolean;
  className?: string;
}

/** Figma Color Thumb, shared by Color Slider and Color Area: the current colour in a white 2 px ring. A soft shadow, not an outline, lifts it off light colours. */
export function ColorThumb({
  className,
  ...props
}: Omit<AriaColorThumbProps, 'className' | 'style'> & { className?: string }) {
  return (
    <AriaColorThumb
      {...props}
      className={`box-border rounded-(--shape-color-thumb-container) border-2 border-(--noda-neutral-50) shadow-[0_1px_6px_color-mix(in_srgb,var(--noda-neutral-900)_24%,transparent)] outline-none transition-shadow duration-(--duration-fast) ease-standard motion-reduce:transition-none data-focus-visible:focus-ring ${className ?? 'size-24'}`}
    />
  );
}

const THUMB = 32; // thumb width; the thumb's travel is inset by half of it so it never leaves the track
const STOPS = 12;

export function ColorSlider({ label, showValue, className, ...props }: ColorSliderProps) {
  return (
    <AriaColorSlider {...props} className={`group flex w-full flex-col gap-8 ${className ?? ''}`}>
      {({ state }) => {
        // Own gradient: the colour scale spans the inset travel and its ends stay flat under the thumb's overhang.
        const { minValue, maxValue } = state.value.getChannelRange(props.channel);
        const stops = Array.from({ length: STOPS + 1 }, (_, i) => {
          const v = minValue + ((maxValue - minValue) * i) / STOPS;
          // The hue track is the full spectrum at S=100% L=50%, independent of the current colour.
          const colour =
            props.channel === 'hue'
              ? parseColor(`hsl(${v}, 100%, 50%)`)
              : state.value.withChannelValue(props.channel, v);
          return `${colour.toString('css')} calc(${THUMB / 2}px + (100% - ${THUMB}px) * ${i / STOPS})`;
        });
        const gradient = `linear-gradient(to right, ${stops.join(', ')})`;
        return (
          <>
            {(label || showValue) && (
              <div className="flex items-center justify-between gap-8">
                {label && <Label className="min-w-0">{label}</Label>}
                {showValue && <SliderOutput className="ml-auto shrink-0 text-p2 text-secondary" />}
              </div>
            )}
            <SliderTrack
              className="hit-area relative mx-16 h-24 data-disabled:opacity-50"
              style={({ defaultStyle }) => ({ ...defaultStyle, background: undefined })}
            >
              <div
                aria-hidden
                className="absolute inset-x-[-16px] inset-y-0 rounded-(--shape-color-slider-track) shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--noda-neutral-900)_10%,transparent)]"
                style={{ background: props.channel === 'alpha' ? `${gradient}, ${checkerboard()}` : gradient }}
              />
              <ColorThumb className="top-1/2 h-22 w-32" />
            </SliderTrack>
          </>
        );
      }}
    </AriaColorSlider>
  );
}
