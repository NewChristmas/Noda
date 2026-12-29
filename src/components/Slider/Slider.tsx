import { useContext, type CSSProperties, type ReactNode } from 'react';
import {
  Slider as AriaSlider,
  SliderOutput as AriaSliderOutput,
  SliderStateContext,
  SliderThumb,
  SliderTrack,
  composeRenderProps,
  type SliderProps as AriaSliderProps,
} from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { Label } from '../Label/Label';
import { cx } from '../../utils/cx';

export type SliderSize = 'sm' | 'md';

export interface SliderProps extends Omit<AriaSliderProps<number | number[]>, 'children'> {
  size?: SliderSize;
  /** Figma "Label". */
  label?: ReactNode;
  /** Put `Slider.Output`, `Slider.Steps` and `Slider.Marks` here (Figma "Output", "Steps", "Marks"). */
  children?: ReactNode;
}

// Figma measurements. `single` = accent pill thumb, `range` = accent circle thumb as tall as the track, so it never leaves it; the knob sits inside the thumb.
// Classes are spelled out in full so Tailwind can see them; `v` is the vertical swap of width and height.
const sizes = {
  md: {
    track:
      'h-20 group-data-[orientation=vertical]/slider:h-auto group-data-[orientation=vertical]/slider:self-stretch group-data-[orientation=vertical]/slider:w-20',
    trackRadius: 'rounded-(--shape-slider-track-md)',
    fillRadius: 'rounded-(--shape-slider-fill-md)',
    thumbRadius: 'rounded-(--shape-slider-thumb-container-md)',
    knobRadius: 'rounded-(--shape-slider-thumb-knob-md)',
    single: {
      inset: 14,
      thumb: 'h-20 w-28 group-data-[orientation=vertical]/slider:h-28 group-data-[orientation=vertical]/slider:w-20',
      knob: 'h-16 w-24 group-data-[orientation=vertical]/slider:h-24 group-data-[orientation=vertical]/slider:w-16',
    },
    range: { inset: 10, thumb: 'size-20', knob: 'size-12' },
  },
  sm: {
    track:
      'h-12 group-data-[orientation=vertical]/slider:h-auto group-data-[orientation=vertical]/slider:self-stretch group-data-[orientation=vertical]/slider:w-12',
    trackRadius: 'rounded-(--shape-slider-track-sm)',
    fillRadius: 'rounded-(--shape-slider-fill-sm)',
    thumbRadius: 'rounded-(--shape-slider-thumb-container-sm)',
    knobRadius: 'rounded-(--shape-slider-thumb-knob-sm)',
    single: {
      inset: 11,
      thumb: 'h-12 w-22 group-data-[orientation=vertical]/slider:h-22 group-data-[orientation=vertical]/slider:w-12',
      knob: 'h-8 w-18 group-data-[orientation=vertical]/slider:h-18 group-data-[orientation=vertical]/slider:w-8',
    },
    range: { inset: 6, thumb: 'size-12', knob: 'size-6' },
  },
} as const;

/** Distance from the start of the value axis, as a CSS percentage, for the current orientation. */
const at = (vertical: boolean, pct: number): CSSProperties => (vertical ? { bottom: `${pct}%` } : { left: `${pct}%` });

export function Slider({ size = 'md', label, className, children, ...props }: SliderProps) {
  const t = useMessages();
  const s = sizes[size];
  return (
    <AriaSlider
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'group/slider grid w-full grid-cols-[1fr_auto] gap-8 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:grid-cols-[auto_auto] data-[orientation=vertical]:grid-rows-[auto_auto_1fr] data-[orientation=vertical]:justify-items-start',
          cn,
        ),
      )}
      style={({ state }) =>
        ({ '--inset': `${(state.values.length > 1 ? s.range : s.single).inset}px` }) as CSSProperties
      }
    >
      {({ state, orientation }) => {
        const vertical = orientation === 'vertical';
        const kind = state.values.length > 1 ? s.range : s.single;
        const start = state.values.length > 1 ? state.getThumbPercent(0) : 0;
        const end = state.getThumbPercent(state.values.length - 1);
        return (
          <>
            {label && (
              <Label className="col-start-1 row-start-1 group-data-[orientation=vertical]/slider:col-span-2">
                {label}
              </Label>
            )}
            {children}
            <SliderTrack
              className={`hit-area relative z-0 col-span-2 col-start-1 row-start-2 mx-(--inset) cursor-default group-data-[orientation=vertical]/slider:col-span-1 group-data-[orientation=vertical]/slider:col-start-1 group-data-[orientation=vertical]/slider:row-start-3 group-data-[orientation=vertical]/slider:mx-0 group-data-[orientation=vertical]/slider:my-(--inset) group-data-disabled/slider:opacity-50 ${s.track}`}
            >
              <div
                className={`absolute inset-x-[calc(var(--inset)*-1)] inset-y-0 bg-strong forced-colors:bg-[Canvas] forced-edge group-data-[orientation=vertical]/slider:inset-x-0 group-data-[orientation=vertical]/slider:inset-y-[calc(var(--inset)*-1)] ${s.trackRadius}`}
              />
              <div
                className={`absolute bg-accent ${s.fillRadius} ${vertical ? 'inset-x-0' : 'inset-y-0'}`}
                style={{
                  // From the outer edge of the first thumb (or the track start) to the outer edge of the last one: the fill is never
                  // narrower than a thumb, so its corners keep their radius and stay hidden behind the thumb at the minimum.
                  [vertical ? 'bottom' : 'left']: `calc(${start * 100}% - var(--inset))`,
                  [vertical ? 'height' : 'width']: `calc(${(end - start) * 100}% + var(--inset) * 2)`,
                }}
              />
              {state.values.map((_, i) => (
                <SliderThumb
                  key={i}
                  index={i}
                  aria-label={state.values.length > 1 ? t(i === 0 ? 'slider.minimum' : 'slider.maximum') : undefined}
                  className={({ isFocusVisible }) =>
                    `z-1 flex items-center justify-center bg-accent outline-none group-data-[orientation=vertical]/slider:left-1/2 group-data-[orientation=horizontal]/slider:top-1/2 ${kind.thumb} ${s.thumbRadius} ${isFocusVisible ? 'focus-ring' : ''}`
                  }
                >
                  {({ isDragging }) => (
                    <div
                      className={`bg-primary shadow-1 transition-transform duration-(--duration-fast) ease-standard motion-reduce:transition-none ${kind.knob} ${s.knobRadius} ${isDragging ? 'scale-90' : ''}`}
                    />
                  )}
                </SliderThumb>
              ))}
            </SliderTrack>
          </>
        );
      }}
    </AriaSlider>
  );
}

/** Figma "Output": the live value, next to the label. */
function Output({ className }: { className?: string }) {
  return (
    <AriaSliderOutput
      className={`col-start-2 row-start-1 text-p2 text-primary group-data-[orientation=vertical]/slider:col-span-2 group-data-[orientation=vertical]/slider:col-start-1 group-data-[orientation=vertical]/slider:row-start-2 group-data-disabled/slider:opacity-50 ${className ?? ''}`}
    />
  );
}

/** Whether a value lies on the filled part of the track. */
const filled = (values: number[], v: number) => (values.length > 1 ? v >= values[0] && v <= values[1] : v <= values[0]);

/** Figma "Steps": a 3 px dot at every step, over the track. Decorative. */
function Steps() {
  const state = useContext(SliderStateContext);
  if (!state) return null;
  const minValue = state.getThumbMinValue(0);
  const maxValue = state.getThumbMaxValue(state.values.length - 1);
  const { step } = state;
  const vertical = state.orientation === 'vertical';
  const count = Math.round((maxValue - minValue) / step);
  return (
    <div
      aria-hidden
      className="pointer-events-none relative z-1 col-span-2 col-start-1 row-start-2 mx-(--inset) self-center group-data-[orientation=vertical]/slider:col-span-1 group-data-[orientation=vertical]/slider:col-start-1 group-data-[orientation=vertical]/slider:row-start-3 group-data-[orientation=vertical]/slider:mx-0 group-data-[orientation=vertical]/slider:my-(--inset) group-data-[orientation=vertical]/slider:w-full group-data-[orientation=vertical]/slider:self-stretch group-data-disabled/slider:opacity-50"
    >
      {Array.from({ length: count + 1 }, (_, i) => {
        const v = minValue + i * step;
        return (
          <span
            key={i}
            className={`absolute size-3 rounded-full ${filled(state.values, v) ? 'bg-icon-on-color/40' : 'bg-icon-secondary/30'} ${vertical ? 'left-1/2' : 'top-1/2'}`}
            style={{
              ...at(vertical, state.getValuePercent(v) * 100),
              transform: vertical ? 'translate(-50%, 50%)' : 'translate(-50%, -50%)',
            }}
          />
        );
      })}
    </div>
  );
}

export interface SliderMarksProps {
  /** Values to label, or `{ value, label }` for custom text. Defaults to the minimum, the middle and the maximum. */
  marks?: (number | { value: number; label: ReactNode })[];
}

/** Figma "Marks": value labels under (or, for a vertical slider, beside) the track. Decorative: the output is the live value. */
function Marks({ marks }: SliderMarksProps) {
  const state = useContext(SliderStateContext);
  if (!state) return null;
  const vertical = state.orientation === 'vertical';
  const min = state.getThumbMinValue(0);
  const max = state.getThumbMaxValue(state.values.length - 1);
  const list = marks ?? [min, (min + max) / 2, max];
  return (
    <div
      aria-hidden
      className="relative col-span-2 col-start-1 row-start-3 mx-(--inset) h-16 group-data-[orientation=vertical]/slider:col-span-1 group-data-[orientation=vertical]/slider:col-start-2 group-data-[orientation=vertical]/slider:mx-0 group-data-[orientation=vertical]/slider:my-(--inset) group-data-[orientation=vertical]/slider:h-auto group-data-[orientation=vertical]/slider:w-32 group-data-disabled/slider:opacity-50"
    >
      {list.map((m) => {
        const { value, label } = typeof m === 'number' ? { value: m, label: m } : m;
        return (
          <span
            key={value}
            className={`absolute whitespace-nowrap text-c2 ${filled(state.values, value) ? 'text-primary' : 'text-secondary'} ${vertical ? 'left-0' : 'top-0'}`}
            style={{
              ...at(vertical, state.getValuePercent(value) * 100),
              transform: vertical ? 'translateY(50%)' : 'translateX(-50%)',
            }}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}

Slider.Output = Output;
Slider.Steps = Steps;
Slider.Marks = Marks;
