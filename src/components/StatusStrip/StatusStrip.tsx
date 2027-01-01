import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {
  Button as AriaButton,
  Disclosure,
  DisclosurePanel,
  Tooltip as AriaTooltip,
  TooltipTriggerStateContext,
} from 'react-aria-components';
import { CaretRight } from 'lucevias';
import { cx } from '../../utils/cx';
import { SPRING } from '../../utils/spring';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { formatResponseTime, formatUptime } from './format';

export type StatusStripStatus = 'up' | 'degraded' | 'down' | 'none';
export type StatusStripSize = 'sm' | 'md';

export interface StatusStripItem {
  /** The period, as people read it: “December 12”, “2 PM”. */
  name: string;
  /** `none`: nothing was measured, for example before the launch. */
  status: StatusStripStatus;
  /** Share of the period without a failure, from 0 to 1. */
  uptime?: number;
  /** What happened: “Payments failed for 42 minutes”. */
  detail?: string;
}

export interface StatusStripProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What is watched: a service, an agent. */
  label: ReactNode;
  /** One bar per period, the oldest first. Up to 90. */
  data: StatusStripItem[];
  /** Share of the whole time without a failure, from 0 to 1. It is rounded down, so 100% means no failure at all. */
  uptime?: number;
  /** Usual response time in milliseconds. */
  responseTime?: number;
  /** Under the first bar: “30 days ago”. */
  startLabel?: ReactNode;
  /** Under the last bar: “Today”. */
  endLabel?: ReactNode;
  /** Height of the bars. Default: `md`, and `sm` inside another strip. */
  size?: StatusStripSize;
  /** A `StatusStrip` for every part. The label becomes a button that opens them. */
  children?: ReactNode;
  /** Controlled: the parts are in view. */
  isExpanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (isExpanded: boolean) => void;
}

const sizes: Record<StatusStripSize, string> = { sm: 'h-24', md: 'h-32' };

// A failure is taller as well as red, so it is found without telling the colors apart.
const bars: Record<StatusStripStatus, string> = {
  up: 'h-5/8 bg-status-success',
  degraded: 'h-13/16 bg-status-warning',
  down: 'h-full bg-status-danger',
  none: 'h-1/4 bg-(--border-color-primary)',
};

const statusText = {
  up: 'statusStrip.up',
  degraded: 'statusStrip.degraded',
  down: 'statusStrip.down',
  none: 'statusStrip.none',
} as const;

const Nested = createContext(false);

/** How a service or an agent worked over time: a thin bar per period, where failures stand out. Opens to its parts. */
export function StatusStrip({
  label,
  data,
  uptime,
  responseTime,
  startLabel,
  endLabel,
  size,
  children,
  isExpanded,
  defaultExpanded,
  onExpandedChange,
  className,
  ...props
}: StatusStripProps) {
  const t = useMessages();
  const locale = useAppLocale() ?? 'en-US';
  const labelId = useId();
  const isNested = useContext(Nested);
  const hasParts = !!children;

  const text = (
    <span id={labelId} className="min-w-0 wrap-break-word">
      {label}
    </span>
  );
  const history = (
    <>
      <div className="flex flex-wrap items-baseline gap-x-12 text-p2">
        {hasParts ? (
          <AriaButton
            slot="trigger"
            className="group hit-area flex max-w-full min-w-0 cursor-default items-baseline gap-4 rounded-4 pe-4 text-start font-medium text-primary outline-none transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard data-hovered:state-hover data-pressed:state-pressed data-focus-visible:focus-ring"
          >
            <CaretRight
              aria-hidden
              className="mt-[calc((1lh-16px)/2)] size-16 shrink-0 self-start text-icon-secondary transition-[rotate] duration-(--duration-medium) ease-standard group-aria-expanded:rotate-90 motion-reduce:transition-none"
            />
            {text}
          </AriaButton>
        ) : (
          <span className={cx('flex max-w-full min-w-0 text-primary', !isNested && 'font-medium')}>{text}</span>
        )}
        {(responseTime !== undefined || uptime !== undefined) && (
          <span className="ms-auto flex flex-wrap gap-x-12 tabular-nums">
            {responseTime !== undefined && (
              <span className="text-secondary">
                <span className="sr-only">{t('statusStrip.responseTime')}: </span>
                {formatResponseTime(responseTime, locale)}
              </span>
            )}
            {uptime !== undefined && (
              <span className="font-medium text-primary">
                <span className="sr-only">{t('statusStrip.uptime')}: </span>
                {formatUptime(uptime, locale)}
              </span>
            )}
          </span>
        )}
      </div>
      <Bars data={data} labelId={labelId} size={size ?? (isNested ? 'sm' : 'md')} />
      {(startLabel || endLabel) && (
        <div className="flex flex-wrap justify-between gap-x-12 text-p3 text-secondary">
          <span className="min-w-0 wrap-break-word">{startLabel}</span>
          <span className="ms-auto min-w-0 wrap-break-word">{endLabel}</span>
        </div>
      )}
    </>
  );

  return (
    <div role="group" aria-labelledby={labelId} {...props} className={cx('w-full min-w-0', className)}>
      {hasParts ? (
        <Disclosure
          isExpanded={isExpanded}
          defaultExpanded={defaultExpanded}
          onExpandedChange={onExpandedChange}
          style={{ '--accordion-spring': SPRING } as CSSProperties}
        >
          <div className="flex flex-col gap-8">{history}</div>
          {/* Clips the height only: the focus outlines inside go over the sides. */}
          <DisclosurePanel className="h-(--disclosure-panel-height) overflow-y-clip transition-[height] duration-[400ms] ease-(--accordion-spring) motion-reduce:transition-none">
            <div className="flex flex-col gap-16 pt-16 pb-4">
              <Nested.Provider value={true}>{children}</Nested.Provider>
            </div>
          </DisclosurePanel>
        </Disclosure>
      ) : (
        <div className="flex flex-col gap-8">{history}</div>
      )}
    </div>
  );
}

/**
 * The bars with one range input over them. A bar is a few pixels wide, so the whole strip is one control: a pointer slides along
 * it, and the input brings the arrow keys and the gestures of screen readers.
 */
function Bars({ data, labelId, size }: { data: StatusStripItem[]; labelId: string; size: StatusStripSize }) {
  const t = useMessages();
  const locale = useAppLocale() ?? 'en-US';
  const summaryId = useId();
  const input = useRef<HTMLInputElement>(null);
  const active = useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = useState<number>();
  // Starts at the latest period, and stays there when new ones come.
  const [picked, setPicked] = useState<number>();
  const [isPinned, setPinned] = useState(false);

  const last = data.length - 1;
  const value = Math.min(picked ?? last, last);
  const shown = hovered !== undefined && hovered <= last ? hovered : isPinned ? value : undefined;
  const item = shown === undefined ? undefined : data[shown];
  const isOpen = item !== undefined;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setHovered(undefined);
      setPinned(false);
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen]);

  const summary = useMemo(() => {
    const count = (status: StatusStripStatus) => data.filter((d) => d.status === status).length;
    const [down, degraded] = [count('down'), count('degraded')];
    if (data.length === count('none')) return t('statusStrip.none');
    if (!down && !degraded) return t('statusStrip.clean');
    return [
      down > 0 && t('statusStrip.downCount', { count: down }),
      degraded > 0 && t('statusStrip.degradedCount', { count: degraded }),
    ]
      .filter(Boolean)
      .join(', ');
  }, [data, t]);

  if (!data.length)
    return <div className={cx('flex items-center text-p3 text-secondary', sizes[size])}>{t('statusStrip.none')}</div>;

  const close = () => {
    setHovered(undefined);
    setPinned(false);
  };

  const describe = ({ name, status, uptime, detail }: StatusStripItem) =>
    [name, t(statusText[status]), uptime !== undefined && formatUptime(uptime, locale), detail]
      .filter(Boolean)
      .join(', ');

  const at = (e: PointerEvent<HTMLElement>) => {
    const middle = (el: Element | null) => {
      const { left = 0, width = 0 } = el?.getBoundingClientRect() ?? {};
      return left + width / 2;
    };
    // Few bars stand apart: the nearest one is meant. Measured between the middles, it also works from right to left.
    const bars = e.currentTarget.querySelectorAll('[data-status]');
    const [from, to] = [middle(bars[0]), middle(bars[last])];
    const index = Math.round(((e.clientX - from) / (to - from || 1)) * last);
    return Math.max(0, Math.min(last, index));
  };

  return (
    <div
      // `pan-y`: a finger slides along the bars and still scrolls the page.
      className={cx(
        'relative flex touch-pan-y items-center justify-between rounded-4 select-none has-focus-visible:focus-ring',
        sizes[size],
      )}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        setPicked(at(e));
        setPinned(true);
        input.current?.focus({ preventScroll: true });
      }}
      onPointerMove={(e) => {
        if (e.pointerType === 'mouse') setHovered(at(e));
        else if (isPinned) setPicked(at(e));
      }}
      onPointerLeave={() => setHovered(undefined)}
      onPointerCancel={() => setPinned(false)}
      // A press would take the focus away from the input again.
      onMouseDown={(e) => e.preventDefault()}
    >
      <input
        ref={input}
        type="range"
        min={0}
        max={last}
        value={value}
        aria-labelledby={labelId}
        aria-describedby={summaryId}
        aria-valuetext={describe(data[value])}
        onChange={(e) => {
          setHovered(undefined);
          setPicked(Number(e.target.value));
          setPinned(true);
        }}
        onFocus={() => setPinned(true)}
        onBlur={() => setPinned(false)}
        className="pointer-events-none absolute inset-0 m-0 size-full opacity-0"
      />
      <span id={summaryId} className="sr-only">
        {summary}
      </span>
      {data.map(({ status }, i) => (
        <span
          key={i}
          ref={i === shown ? active : undefined}
          aria-hidden
          data-status={status}
          className="flex h-full max-w-10 min-w-0 flex-1 items-center justify-center"
        >
          <span
            className={cx(
              // Whole pixels, or some of 90 bars on a phone would look thicker than the others.
              'w-[max(1px,round(down,72%,1px))] shrink-0 forced-color-adjust-none rounded-2 transition-opacity duration-(--duration-fast) ease-standard',
              bars[status],
              shown !== undefined && shown !== i && 'opacity-40',
            )}
          />
        </span>
      ))}
      {/* React Aria reads the state of a tooltip without a trigger from here. */}
      <TooltipTriggerStateContext.Provider value={{ isOpen, shouldSkipAnimation: false, open() {}, close }}>
        <AriaTooltip
          triggerRef={active}
          placement="top"
          offset={8}
          containerPadding={8}
          className="pointer-events-none w-max max-w-240 rounded-(--shape-chart-tooltip-container) bg-overlay px-12 py-8 text-p3 shadow-3 dark:bg-tertiary"
        >
          {item && (
            <div className="flex flex-col gap-4">
              <div className="flex justify-between gap-16 text-primary">
                <span className="min-w-0 wrap-break-word">{item.name}</span>
                {item.uptime !== undefined && (
                  <span className="shrink-0 font-medium tabular-nums">{formatUptime(item.uptime, locale)}</span>
                )}
              </div>
              <div className="flex items-center gap-8 text-secondary">
                <span
                  aria-hidden
                  className={cx('size-8! shrink-0 forced-color-adjust-none rounded-2', bars[item.status])}
                />
                {t(statusText[item.status])}
              </div>
              {item.detail && <div className="wrap-break-word text-secondary">{item.detail}</div>}
            </div>
          )}
        </AriaTooltip>
      </TooltipTriggerStateContext.Provider>
    </div>
  );
}
