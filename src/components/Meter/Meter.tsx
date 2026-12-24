import type { ReactNode } from 'react';
import { Label, Meter as AriaMeter, type MeterProps as AriaMeterProps } from 'react-aria-components';

export type MeterColor = 'default' | 'warning' | 'danger';
export type MeterSize = 'sm' | 'md';

export interface MeterProps extends Omit<AriaMeterProps, 'children' | 'className' | 'valueLabel'> {
  /** Figma "Status". Set it from your own thresholds, for example warning at 80 % and danger at 95 %. */
  color?: MeterColor;
  size?: MeterSize;
  label?: ReactNode;
  /** Value text on the right, for example "7.5 of 10 GB". Also used as `aria-valuetext`. */
  valueLabel?: string;
  /** Figma "Scale": show the min and max under the track. */
  showScale?: boolean;
  className?: string;
}

const fills: Record<MeterColor, string> = {
  default: 'bg-accent',
  warning: 'bg-status-warning',
  danger: 'bg-status-danger',
};

export function Meter({
  color = 'default',
  size = 'md',
  label,
  valueLabel,
  showScale,
  className = '',
  ...props
}: MeterProps) {
  return (
    <AriaMeter {...props} valueLabel={valueLabel} className={`flex w-full flex-col gap-8 ${className}`}>
      {({ percentage }) => (
        <>
          {(label || valueLabel) && (
            <div className="flex justify-between gap-8 text-p2">
              {label && <Label className="font-medium text-primary">{label}</Label>}
              {valueLabel && <span className="ml-auto text-secondary">{valueLabel}</span>}
            </div>
          )}
          <div
            className={`overflow-hidden rounded-(--shape-meter-track) bg-fill-tertiary ${size === 'sm' ? 'h-4' : 'h-8'}`}
          >
            <div
              className={`h-full rounded-(--shape-meter-fill) transition-[width] duration-(--duration-medium) ease-standard motion-reduce:transition-none ${fills[color]}`}
              style={{ width: `${percentage}%` }}
            />
          </div>
          {showScale && (
            <div className="flex justify-between text-p3 text-secondary">
              <span>{props.minValue ?? 0}</span>
              <span>{props.maxValue ?? 100}</span>
            </div>
          )}
        </>
      )}
    </AriaMeter>
  );
}
