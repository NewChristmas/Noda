import type { CSSProperties, ReactNode } from 'react';
import {
  Label as AriaLabel,
  Slider as AriaSlider,
  SliderOutput,
  SliderThumb,
  SliderTrack,
  type SliderProps as AriaSliderProps,
} from 'react-aria-components';

export type SliderFieldSize = 'sm' | 'md' | 'lg';

export interface SliderFieldProps extends Omit<AriaSliderProps<number>, 'children' | 'orientation' | 'className'> {
  /** Text on the left, inside the field. Without it, pass `aria-label`. */
  label?: ReactNode;
  /** Static text after the value (px, %, ms). */
  unit?: ReactNode;
  size?: SliderFieldSize;
  /**
   * Tick marks along the bottom edge. `true` puts one at every step (or every 5% when there are more than 40 steps);
   * a number sets how many ticks to draw, ends included.
   */
  ticks?: boolean | number;
  className?: string;
}

// `inset` keeps the handle off the rounded corners: the handle travels between `inset` and `100% - inset`,
// and the fill always ends `inset` past it, so at the minimum a short sliver stays visible under the handle.
const sizes: Record<SliderFieldSize, { h: string; pad: string; text: string; line: string; inset: number }> = {
  sm: { h: 'h-40', pad: 'px-12', text: 'text-p2', line: 'h-14', inset: 8 },
  md: { h: 'h-48', pad: 'px-16', text: 'text-p2', line: 'h-16', inset: 10 },
  lg: { h: 'h-56', pad: 'px-16', text: 'text-p1', line: 'h-20', inset: 12 },
};

/** Number of ticks for `ticks={true}`: one per step, capped so they stay readable. */
function tickCount(ticks: boolean | number, min: number, max: number, step: number) {
  if (typeof ticks === 'number') return Math.max(2, Math.round(ticks));
  const steps = Math.round((max - min) / step);
  return steps > 0 && steps <= 40 ? steps + 1 : 21;
}

/**
 * A field-sized slider: the label and the value sit inside the field, and the field itself is the track.
 * Drag anywhere or press to jump; the arrow keys move by one step.
 */
export function SliderField({ label, unit, size = 'md', ticks, className, minValue = 0, maxValue = 100, step = 1, ...props }: SliderFieldProps) {
  const s = sizes[size];
  return (
    <AriaSlider
      {...props}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      className={`group/slider-field w-full ${className ?? ''}`}
      style={{ '--inset': `${s.inset}px` } as CSSProperties}
    >
      {({ state }) => {
        const p = state.getThumbPercent(0);
        const count = ticks ? tickCount(ticks, minValue, maxValue, step) : 0;
        return (
          <SliderTrack
            className={({ isDisabled }) =>
              [
                'group/track relative block cursor-ew-resize touch-none select-none overflow-hidden rounded-(--shape-input-container) bg-secondary',
                'transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
                'has-data-focus-visible:focus-ring',
                isDisabled ? 'cursor-default bg-state-disabled! opacity-50' : '',
                count ? 'pb-20' : '',
              ].join(' ')
            }
          >
            {/* Fill: from the start to just past the handle. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 bg-state-selected"
              style={{ width: `calc(${p} * (100% - var(--inset) * 2) + var(--inset) * 2)` }}
            />
            {count > 0 && (
              <div aria-hidden className="pointer-events-none absolute inset-x-(--inset) bottom-8 h-8">
                {Array.from({ length: count }, (_, i) => (
                  <span
                    key={i}
                    className="absolute top-0 h-full w-1 -translate-x-1/2 rounded-full bg-icon-secondary/40"
                    style={{ left: `${(i / (count - 1)) * 100}%` }}
                  />
                ))}
              </div>
            )}
            <div className={`pointer-events-none relative flex items-center justify-between gap-12 ${s.h} ${s.pad} ${s.text}`}>
              {label && <AriaLabel className="min-w-0 truncate text-secondary">{label}</AriaLabel>}
              <span className="ml-auto flex shrink-0 items-baseline gap-4">
                <SliderOutput className="text-primary tabular-nums" />
                {unit && <span className="text-secondary">{unit}</span>}
              </span>
            </div>
            {/* Handle: a thin line at the value. It is the focusable range input. */}
            <div className={`pointer-events-none absolute top-0 inset-x-(--inset) ${s.h}`}>
              <SliderThumb className="top-1/2 flex h-full w-12 items-center justify-center outline-none">
                {({ isDragging, isFocusVisible }) => (
                  <span
                    className={[
                      'w-2 rounded-full transition-[background-color,transform] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
                      s.line,
                      isDragging || isFocusVisible ? 'scale-y-125 bg-icon-primary' : 'bg-icon-secondary/50 group-data-hovered/track:bg-icon-secondary',
                    ].join(' ')}
                  />
                )}
              </SliderThumb>
            </div>
          </SliderTrack>
        );
      }}
    </AriaSlider>
  );
}
