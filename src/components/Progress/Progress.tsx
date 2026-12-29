import type { ReactNode } from 'react';
import { Label, ProgressBar, type ProgressBarProps } from 'react-aria-components';
import './Progress.css';

export type ProgressColor = 'default' | 'success' | 'warning' | 'danger';
export type ProgressSize = 'sm' | 'md' | 'lg';

export interface ProgressProps extends Omit<ProgressBarProps, 'children' | 'className' | 'valueLabel'> {
  /** Figma "Status". */
  color?: ProgressColor;
  size?: ProgressSize;
  label?: ReactNode;
  /** Show the value text on the right (the percent by default). */
  showValueLabel?: boolean;
  /** Custom value text, for example "3 of 5 files". Also used as `aria-valuetext`. */
  valueLabel?: string;
  className?: string;
}

const fills: Record<ProgressColor, string> = {
  default: 'bg-accent',
  success: 'bg-status-success',
  warning: 'bg-status-warning',
  danger: 'bg-status-danger',
};
const strokes: Record<ProgressColor, string> = {
  default: 'text-(color:--background-color-accent)',
  success: 'text-(color:--background-color-status-success)',
  warning: 'text-(color:--background-color-status-warning)',
  danger: 'text-(color:--background-color-status-danger)',
};
const tracks: Record<ProgressSize, string> = { sm: 'h-4', md: 'h-8', lg: 'h-12' };

/** Indeterminate: the fill segment slides; with reduced motion it fills the track and pulses instead. */
const indeterminate =
  'w-1/3 animate-[noda-progress-slide_var(--duration-slower)_var(--ease-linear)_infinite] motion-reduce:w-full motion-reduce:animate-pulse';

export function Progress({
  color = 'default',
  size = 'md',
  label,
  showValueLabel,
  valueLabel,
  className = '',
  ...props
}: ProgressProps) {
  return (
    <ProgressBar {...props} valueLabel={valueLabel} className={`flex w-full flex-col gap-8 ${className}`}>
      {({ percentage, valueText, isIndeterminate }) => (
        <>
          {(label || (showValueLabel && !isIndeterminate)) && (
            <div className="flex justify-between gap-8 text-p2">
              {label && <Label className="font-medium text-primary">{label}</Label>}
              {showValueLabel && !isIndeterminate && (
                <span className="ml-auto text-secondary">{valueLabel ?? valueText}</span>
              )}
            </div>
          )}
          <div className={`overflow-hidden rounded-(--shape-progress-bar-track) bg-fill-tertiary ${tracks[size]}`}>
            <div
              className={`h-full rounded-(--shape-progress-bar-fill) transition-[width] duration-(--duration-medium) ease-standard motion-reduce:transition-none ${fills[color]} ${isIndeterminate ? indeterminate : ''}`}
              style={isIndeterminate ? undefined : { width: `${percentage}%` }}
            />
          </div>
        </>
      )}
    </ProgressBar>
  );
}

export interface ProgressCircleProps extends ProgressProps {
  /** An icon in the center, in place of the value text. Decorative: `aria-label` names the circle. */
  icon?: ReactNode;
}

// Diameter and ring thickness; the value sits in the center from md up, an icon in every size.
const rings: Record<ProgressSize, { box: number; ring: number; text: string; icon: string }> = {
  sm: { box: 24, ring: 3, text: '', icon: '[&_svg]:size-12' },
  md: { box: 40, ring: 4, text: 'text-c2', icon: '[&_svg]:size-20' },
  lg: { box: 64, ring: 6, text: 'text-p1 font-medium', icon: '[&_svg]:size-28' },
};

export function ProgressCircle({
  color = 'default',
  size = 'md',
  label,
  showValueLabel,
  valueLabel,
  icon,
  className = '',
  ...props
}: ProgressCircleProps) {
  const { box, ring, text, icon: iconSize } = rings[size];
  const r = (box - ring) / 2;
  const c = 2 * Math.PI * r;
  return (
    <ProgressBar
      {...props}
      aria-label={props['aria-label'] ?? (typeof label === 'string' ? label : undefined)}
      valueLabel={valueLabel}
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: box, height: box }}
    >
      {({ percentage, valueText, isIndeterminate }) => (
        <>
          <svg
            width={box}
            height={box}
            viewBox={`0 0 ${box} ${box}`}
            fill="none"
            aria-hidden
            className={`${strokes[color]} ${isIndeterminate ? 'animate-spin [animation-duration:1s] motion-reduce:animate-pulse' : '-rotate-90'}`}
          >
            <circle
              cx={box / 2}
              cy={box / 2}
              r={r}
              strokeWidth={ring}
              className="stroke-(--background-color-tertiary)"
            />
            <circle
              cx={box / 2}
              cy={box / 2}
              r={r}
              strokeWidth={ring}
              stroke="currentColor"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={isIndeterminate ? c * 0.75 : c * (1 - (percentage ?? 0) / 100)}
              className="transition-[stroke-dashoffset] duration-(--duration-medium) ease-standard motion-reduce:transition-none"
            />
          </svg>
          {icon && (
            <span aria-hidden className={`absolute flex text-icon-primary ${iconSize}`}>
              {icon}
            </span>
          )}
          {!icon && showValueLabel && !isIndeterminate && text && (
            <span className={`absolute text-primary ${text}`}>{valueLabel ?? valueText}</span>
          )}
        </>
      )}
    </ProgressBar>
  );
}
