import { useId, useState, type HTMLAttributes, type ReactNode } from 'react';
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { CaretLeft, CaretRight } from 'lucevias';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { seriesColor } from '../Chart/Chart';
import { ChartCardHeader } from '../ChartCard/ChartCard';
import { IconButton } from '../IconButton/IconButton';

/** Progress of the three rings of a day, each 0 to 1: outer, middle, inner. */
export type DayRings = [number, number, number];

export interface MostActiveDaysCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  /** Figma "Value": the headline, e.g. the month total. */
  headline: ReactNode;
  /** Figma "Unit". */
  unit?: ReactNode;
  /** Visible month as "YYYY-MM". Controlled; use `defaultMonth` to start somewhere. */
  month?: string;
  defaultMonth?: string;
  onMonthChange?: (month: string) => void;
  /** Figma "Month nav": show the previous and next month buttons. Default true. */
  monthNav?: boolean;
  /** Ring progress by date ("YYYY-MM-DD"). Days without an entry are drawn empty and dimmed. */
  data: Record<string, DayRings>;
  /** Names of the three rings for the accessible description of a day, outer first. Default "Move", "Exercise", "Stand". */
  ringNames?: [string, string, string];
  /** Figma "Selected date": "YYYY-MM-DD". Controlled; use `defaultSelectedDate` to start with a day selected. */
  selectedDate?: string | null;
  defaultSelectedDate?: string | null;
  onSelectedDateChange?: (date: string | null) => void;
}

const ringColors = [seriesColor(5), seriesColor(2), seriesColor(0)];
const radii = [13, 8.5, 4];

function Rings({ value }: { value?: DayRings }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className="aspect-square w-full max-w-32 -rotate-90">
      {radii.map((r, i) => (
        <g key={r} fill="none" stroke={ringColors[i]} strokeWidth={4} strokeLinecap="round">
          <circle cx={16} cy={16} r={r} opacity={0.15} />
          {value && value[i] > 0 && (
            <circle cx={16} cy={16} r={r} pathLength={100} strokeDasharray={`${Math.min(1, value[i]) * 100} 100`} />
          )}
        </g>
      ))}
    </svg>
  );
}

const pad = (n: number) => String(n).padStart(2, '0');
const shift = (m: string, d: number) => {
  const [y, mo] = m.split('-').map(Number);
  const t = new Date(y, mo - 1 + d, 1);
  return `${t.getFullYear()}-${pad(t.getMonth() + 1)}`;
};

/** Month of daily activity rings with a month switcher and a selectable day. */
export function MostActiveDaysCard({
  title: titleProp,
  headline,
  unit,
  month,
  defaultMonth = '2026-07',
  onMonthChange,
  monthNav = true,
  data,
  ringNames: ringNamesProp,
  selectedDate,
  defaultSelectedDate = null,
  onSelectedDateChange,
  className = '',
  ...props
}: MostActiveDaysCardProps) {
  const t = useMessages();
  const title = titleProp === undefined ? t('mostActiveDaysCard.title') : titleProp;
  const ringNames = ringNamesProp ?? [
    t('mostActiveDaysCard.move'),
    t('mostActiveDaysCard.exercise'),
    t('mostActiveDaysCard.stand'),
  ];
  const id = useId();
  const [m0, setM] = useState(defaultMonth);
  const [s0, setS] = useState<string | null>(defaultSelectedDate);
  const m = month ?? m0;
  const sel = selectedDate === undefined ? s0 : selectedDate;
  const [y, mo] = m.split('-').map(Number);
  const first = new Date(y, mo - 1, 1);
  const locale = useAppLocale() ?? 'en';
  const name = (style: 'long' | 'short') => {
    // A heading of its own, so it starts with a capital in languages that write months in lower case.
    const text = first.toLocaleString(locale, { month: style });
    return text[0].toLocaleUpperCase(locale) + text.slice(1);
  };
  const go = (d: number) => {
    const n = shift(m, d);
    setM(n);
    onMonthChange?.(n);
  };
  const days = Array.from({ length: new Date(y, mo, 0).getDate() }, (_, i) => `${m}-${pad(i + 1)}`);
  return (
    <div
      role="group"
      aria-labelledby={id}
      {...props}
      data-surface="secondary"
      className={`flex w-352 max-w-full flex-col gap-12 rounded-(--shape-chart-card-container) bg-secondary p-16 ${className}`}
    >
      <div className="flex flex-wrap items-start gap-12">
        <ChartCardHeader
          className="min-w-0 flex-[1_1_128px]"
          title={title}
          titleId={id}
          headline={headline}
          unit={unit}
        />
        {monthNav && (
          <div className="flex items-center rounded-(--shape-chart-card-tile) bg-primary p-4">
            <IconButton
              variant="ghost"
              size="sm"
              aria-label={t('calendar.previousMonth')}
              icon={<CaretLeft />}
              onPress={() => go(-1)}
            />
            <span aria-live="polite" className="w-72 text-center text-p2 font-medium text-primary">
              {name('long')}
            </span>
            <IconButton
              variant="ghost"
              size="sm"
              aria-label={t('calendar.nextMonth')}
              icon={<CaretRight />}
              onPress={() => go(1)}
            />
          </div>
        )}
      </div>
      <div className="flex flex-col gap-12 rounded-(--shape-chart-card-tile) bg-primary p-16">
        <div className="text-p2 font-medium text-primary">{name('short')}</div>
        <ToggleButtonGroup
          aria-label={t('mostActiveDaysCard.days', { month: name('long') })}
          selectionMode="single"
          selectedKeys={sel && days.includes(sel) ? [sel] : []}
          onSelectionChange={(k) => {
            const v = [...k][0] != null ? String([...k][0]) : null;
            setS(v);
            onSelectedDateChange?.(v);
          }}
          className="grid grid-cols-7 gap-y-8"
        >
          {days.map((d, i) => {
            const v = data[d];
            return (
              <ToggleButton
                key={d}
                id={d}
                aria-label={`${new Date(y, mo - 1, i + 1).toLocaleString(locale, { month: 'long', day: 'numeric' })}${v ? `: ${v.map((x, k) => `${ringNames[k]} ${Math.round(x * 100)}%`).join(', ')}` : `: ${t('mostActiveDaysCard.noData')}`}`}
                className={`flex cursor-default flex-col items-center gap-2 rounded-(--shape-most-active-days-card-day) border border-transparent px-2 py-4 outline-none transition-colors duration-(--duration-fast) motion-reduce:transition-none data-focus-visible:focus-ring data-hovered:bg-state-hover data-selected:border-(--text-color-primary) ${v ? 'text-primary' : 'text-tertiary'}`}
              >
                <span aria-hidden className="text-p2 tabular-nums">
                  {i + 1}
                </span>
                <Rings value={v} />
              </ToggleButton>
            );
          })}
        </ToggleButtonGroup>
      </div>
    </div>
  );
}
