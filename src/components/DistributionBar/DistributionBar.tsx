import { useId, useState, type HTMLAttributes, type PointerEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useAppLocale } from '../LocaleProvider/useMessages';

export type DistributionBarSize = 'sm' | 'md' | 'lg';
export type DistributionBarLegend = 'list' | 'inline' | 'hidden';

export interface DistributionBarItem {
  name: string;
  /** The amount, not the percent. */
  value: number;
  /** CSS color. Default: the chart color of its place in `data`, six in all. */
  color?: string;
}

export interface DistributionBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The parts, largest first. Up to 6: put the rest into "Other". */
  data: DistributionBarItem[];
  /** What is divided, for example "Spent in December". Without it pass `aria-label`. */
  label?: ReactNode;
  /** The total on the right, for example "$2,480". */
  valueLabel?: ReactNode;
  /** The whole, when the parts don't fill it: a budget, a storage limit. The rest of the bar stays empty and the percents count from it. Default: the sum of the parts. */
  maxValue?: number;
  /** `list` (default): a row per part with the amount and the percent. `inline`: names and percents in a line. `hidden`: only for screen readers. */
  legend?: DistributionBarLegend;
  size?: DistributionBarSize;
  /** Formats the amounts in the list. */
  valueFormatter?: (value: number) => ReactNode;
}

const sizes: Record<DistributionBarSize, string> = { sm: 'h-8', md: 'h-12', lg: 'h-24' };

const legends: Record<DistributionBarLegend, string> = {
  list: 'flex flex-col gap-12 text-p2',
  inline: 'flex flex-wrap gap-x-16 gap-y-4 text-p3',
  hidden: 'sr-only',
};

// The same colors as `seriesColor` of the charts, which can't be imported here: it would bring their library along.
const partColor = (index: number) => `var(--color-chart-series-${(index % 6) + 1})`;

/** One total split into parts: a bar of segments and a legend with their shares. */
export function DistributionBar({
  data,
  label,
  valueLabel,
  maxValue = 0,
  legend = 'list',
  size = 'md',
  valueFormatter,
  className,
  ...props
}: DistributionBarProps) {
  const labelId = useId();
  const locale = useAppLocale() ?? 'en';
  const [active, setActive] = useState<string>();

  const parts = data.map((item, i) => ({ ...item, color: item.color ?? partColor(i), value: Math.max(0, item.value) }));
  const sum = parts.reduce((total, { value }) => total + value, 0);
  const whole = Math.max(sum, maxValue);
  const share = (value: number) => (whole ? value / whole : 0);
  const rest = 1 - share(sum);

  const percent = new Intl.NumberFormat(locale, { style: 'percent' });
  const percentText = (value: number) => {
    const part = share(value);
    return part > 0 && part < 0.01 ? `<${percent.format(0.01)}` : percent.format(part);
  };
  const format = valueFormatter ?? ((value: number) => new Intl.NumberFormat(locale).format(value));

  // A finger leaves no hover behind, so only a mouse highlights.
  const highlight = (name: string) => ({
    onPointerEnter: (e: PointerEvent) => e.pointerType === 'mouse' && setActive(name),
    onPointerLeave: () => setActive(undefined),
  });
  const dim = (name: string) => active !== undefined && active !== name && 'opacity-40';
  const fade = 'transition-opacity duration-(--duration-fast) ease-standard';

  return (
    <div
      role="group"
      aria-labelledby={label && !props['aria-label'] ? labelId : undefined}
      {...props}
      className={cx('flex w-full min-w-0 flex-col gap-16', className)}
    >
      <div className="flex flex-col gap-8">
        {(label || valueLabel) && (
          <div className="flex justify-between gap-8 text-p2">
            {label && (
              <span id={labelId} className="min-w-0 break-words font-medium text-primary">
                {label}
              </span>
            )}
            {valueLabel && <span className="ms-auto text-secondary tabular-nums">{valueLabel}</span>}
          </div>
        )}
        <div aria-hidden className={cx('flex gap-2 overflow-hidden rounded-(--shape-meter-track)', sizes[size])}>
          {parts.map(
            ({ name, value, color }) =>
              value > 0 && (
                <span
                  key={name}
                  {...highlight(name)}
                  className={cx(
                    'min-w-4 basis-0 forced-color-adjust-none rounded-2 transition-[flex-grow,opacity] duration-(--duration-medium) ease-standard motion-reduce:transition-opacity',
                    dim(name),
                  )}
                  // Percents and not the amounts: parts that add up to less than 1 would not fill the bar.
                  style={{ flexGrow: share(value) * 100, background: color }}
                />
              ),
          )}
          {rest > 0.0001 && (
            <span
              className="basis-0 rounded-2 bg-fill-tertiary transition-[flex-grow] duration-(--duration-medium) ease-standard motion-reduce:transition-none"
              style={{ flexGrow: rest * 100 }}
            />
          )}
        </div>
      </div>
      {parts.length > 0 && (
        <ul className={cx('m-0 list-none p-0', legends[legend])}>
          {parts.map(({ name, value, color }) => (
            <li
              key={name}
              {...highlight(name)}
              className={cx(
                'flex min-w-0 items-baseline gap-8',
                legend === 'list' && fade,
                legend === 'list' && dim(name),
              )}
            >
              <span
                aria-hidden
                className="size-8 shrink-0 forced-color-adjust-none rounded-2"
                style={{ background: color }}
              />
              <span className={cx('min-w-0 break-words', legend === 'list' ? 'flex-1 text-primary' : 'text-secondary')}>
                {name}
              </span>{' '}
              {legend !== 'inline' && (
                <span className="shrink-0 font-medium text-primary tabular-nums">{format(value)}</span>
              )}{' '}
              <span
                className={cx(
                  'shrink-0 tabular-nums',
                  legend === 'list' ? 'min-w-40 text-end text-secondary' : 'font-medium text-primary',
                )}
              >
                {percentText(value)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
