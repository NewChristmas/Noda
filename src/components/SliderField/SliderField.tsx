import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Label as AriaLabel,
  Slider as AriaSlider,
  SliderOutput,
  SliderThumb,
  SliderTrack,
  type SliderProps as AriaSliderProps,
} from 'react-aria-components';
import { cx } from '../../utils/cx';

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
  /**
   * Notches across the middle of the field that the value snaps to: the number of positions, ends included.
   * Dragging and the arrow keys move from notch to notch; `step` is ignored.
   */
  detents?: number;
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
export function SliderField({
  label,
  unit,
  size = 'md',
  ticks,
  detents,
  className,
  minValue = 0,
  maxValue = 100,
  step: stepProp = 1,
  ...props
}: SliderFieldProps) {
  const s = sizes[size];
  const notches = detents && detents >= 2 ? Math.round(detents) : 0;
  const step = notches ? (maxValue - minValue) / (notches - 1) : stepProp;
  // Notches stay clear of the label and the value: measure where the text ends and starts.
  const trackRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const [clear, setClear] = useState({ from: 0, to: Infinity });
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!notches || !track) return;
    const measure = () => {
      const box = track.getBoundingClientRect();
      const from = labelRef.current ? labelRef.current.getBoundingClientRect().right - box.left + 8 : 0;
      const to = valueRef.current ? valueRef.current.getBoundingClientRect().left - box.left - 8 : box.width;
      setClear((c) => (c.from === from && c.to === to ? c : { from, to }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    if (labelRef.current) ro.observe(labelRef.current);
    if (valueRef.current) ro.observe(valueRef.current);
    return () => ro.disconnect();
  }, [notches]);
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
            ref={trackRef}
            className={({ isDisabled }) =>
              cx(
                'group/track relative block cursor-ew-resize touch-none select-none overflow-hidden rounded-(--shape-input-container) bg-fill-secondary',
                'transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
                'has-data-focus-visible:focus-ring',
                isDisabled ? 'cursor-default bg-state-disabled! opacity-50' : '',
                count ? 'pb-20' : '',
              )
            }
          >
            {/* Fill: from the start to just past the handle. */}
            <div
              aria-hidden
              className={`pointer-events-none absolute inset-y-0 left-0 bg-state-selected ${notches ? 'transition-[width] duration-(--duration-fast) ease-standard motion-reduce:transition-none' : ''}`}
              style={{ width: `calc(${p} * (100% - var(--inset) * 2) + var(--inset) * 2)` }}
            />
            {notches > 2 && (
              <div
                aria-hidden
                className={`pointer-events-none absolute top-0 inset-x-(--inset) flex items-center ${s.h}`}
              >
                {Array.from({ length: notches - 2 }, (_, i) => {
                  const f = (i + 1) / (notches - 1);
                  const x = s.inset + f * ((trackRef.current?.clientWidth ?? 0) - s.inset * 2);
                  return (
                    <span
                      key={i}
                      className={`absolute h-10 w-1 -translate-x-1/2 rounded-full bg-icon-secondary/40 transition-opacity duration-(--duration-fast) ${x < clear.from || x > clear.to ? 'opacity-0' : ''}`}
                      style={{ left: `${f * 100}%` }}
                    />
                  );
                })}
              </div>
            )}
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
            <div
              className={`pointer-events-none relative flex items-center justify-between gap-12 ${s.h} ${s.pad} ${s.text}`}
            >
              {label && (
                <AriaLabel className="min-w-0 truncate text-secondary">
                  <span ref={labelRef}>{label}</span>
                </AriaLabel>
              )}
              <span ref={valueRef} className="ml-auto flex shrink-0 items-baseline gap-4">
                <SliderOutput className="text-primary tabular-nums" />
                {unit && <span className="text-secondary">{unit}</span>}
              </span>
            </div>
            {/* Handle: a thin line at the value. It is the focusable range input. */}
            <div className={`pointer-events-none absolute top-0 inset-x-(--inset) ${s.h}`}>
              <SliderThumb
                className={`top-1/2 flex h-full w-12 items-center justify-center outline-none ${notches ? 'transition-[left] duration-(--duration-fast) ease-standard motion-reduce:transition-none' : ''}`}
              >
                {({ isDragging, isFocusVisible }) => (
                  <span
                    className={cx(
                      'w-2 rounded-full forced-colors:bg-[Highlight] transition-[background-color,transform] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
                      s.line,
                      isDragging || isFocusVisible
                        ? 'scale-y-125 bg-icon-primary'
                        : 'bg-icon-secondary/50 group-data-hovered/track:bg-icon-secondary',
                    )}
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
