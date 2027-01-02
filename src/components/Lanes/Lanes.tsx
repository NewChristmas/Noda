import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';
import { useScrollFade } from '../../utils/useScrollFade';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { Handoffs, type LanesHandoff } from './Handoffs';
import { LanesBar } from './LanesBar';
import { LanesTooltip } from './LanesTooltip';
import { AxisTexts } from './AxisTexts';
import { isMoveKey, neighbour, placeItems, type PlacedItem } from './layout';
import { statuses } from './statuses';
import { around, chooseStep, isClock, ticks, timeFormat, type Unit } from './time';
import { useNow } from './useNow';

export type { LanesHandoff } from './Handoffs';

/** A `Date`, or milliseconds as in `Date.now()`. */
export type LanesTime = Date | number;
/** `waiting`: stopped until somebody answers. */
export type LanesStatus = 'planned' | 'running' | 'waiting' | 'paused' | 'complete' | 'error';

export interface LanesItem {
  /** Unique in all the lanes: `handoffs` name items by it. */
  id: string;
  /** What is done: “Opening 12 pages”. */
  label: string;
  start: LanesTime;
  /** When it stopped. Without it the item goes on until now. A plan to the end of Friday ends at midnight. */
  end?: LanesTime;
  /** Default: `complete`, and without an `end` `running`, or `planned` when it starts later than now. */
  status?: LanesStatus;
  /** One line more in the tooltip: the question that waits, the reason of a failure. */
  detail?: string;
}

export interface Lane {
  /** Unique in the component. */
  id: string;
  /** An agent, a person, a team. */
  name: string;
  /** An `Avatar` of 24 px. Hidden from screen readers. */
  avatar?: ReactNode;
  /** In any order. Items at the same time stand one under another. */
  items: LanesItem[];
}

export interface LanesProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** One row per agent or person. */
  lanes: Lane[];
  /** Lines from one item to the next: who passed the work to whom. */
  handoffs?: LanesHandoff[];
  /** The line of the current time. Default: the real time, which moves by itself. Pin it in tests and for work that is over. */
  now?: LanesTime;
  /** Where the axis starts. Default: a round time before the first item. */
  start?: LanesTime;
  /** Where the axis ends. Default: a round time after the last item. */
  end?: LanesTime;
  /** IANA name, such as `Europe/Berlin`. Default: the zone of the device. Set it when the page is rendered on a server. */
  timeZone?: string;
  /** Width of the time in px under which it scrolls sideways instead of getting narrower. */
  minTimeWidth?: number;
  /** Called with an item that was pressed, for example to open its log. */
  onAction?: (item: LanesItem) => void;
}

/** Room for the text of a tick at the usual text size: “10:45 AM”, “10:45:30 AM”. */
const TICK = 72;
const TICK_SECONDS = 92;
/** Half of the “Now” badge with a gap. */
const BADGE = 32;
/** Of the time on both sides, `px-16`. */
const PADDING = 16;

/** So long without a scroll event, in milliseconds, and the scroll is over. */
const SCROLL_END = 100;

/** As high as its text with 8 px above and below, so large text has room. */
const BAR = 'calc(1lh + 16px)';
const ROW = 'calc(1lh + 20px)';

/** Who did what and when: a row per agent or person with pieces of work on one axis of time, and lines where work changes hands. */
export function Lanes({
  lanes,
  handoffs = [],
  now: nowProp,
  start: startProp,
  end: endProp,
  timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
  minTimeWidth = 480,
  onAction,
  className,
  ...props
}: LanesProps) {
  const t = useMessages();
  const locale = useAppLocale() ?? 'en-US';
  const format = useMemo(() => timeFormat({ timeZone, locale }), [timeZone, locale]);
  const now = useNow(nowProp);
  const body = useRef<HTMLDivElement>(null);
  const axis = useRef<HTMLDivElement>(null);
  const {
    ref: scroller,
    onScroll,
    style: fade,
  } = useScrollFade<HTMLDivElement>({
    orientation: 'horizontal',
    visibility: 'end',
    size: 32,
  });
  // Of the axis, and how many times larger than usual its text is. A guess until it is measured.
  const [size, setSize] = useState({ width: minTimeWidth, scale: 1 });
  const [hovered, setHovered] = useState<string>();
  const [pinned, setPinned] = useState<string>();
  const [current, setCurrent] = useState<string>();

  const placed = lanes.map((lane) => placeItems(lane, now));
  const all = placed.flatMap(({ items }) => items);

  const first = Math.min(...all.map((i) => i.start));
  const last = Math.max(...all.map((i) => i.end));
  const [from, to] = all.length ? around(first, last, { timeZone, locale }) : [now ?? 0, (now ?? 0) + 3_600_000];
  const start = Number(startProp ?? from);
  const end = Math.max(start + 1, Number(endProp ?? to));
  const hasAxis = all.length > 0 || (startProp !== undefined && endProp !== undefined);

  const at = (time: number) => (Math.min(end, Math.max(start, time)) - start) / (end - start);
  const percent = (share: number) => `${share * 100}%`;
  const isInView = (i: PlacedItem) => i.end >= start && i.start <= end;
  const shownLanes = placed.map((lane) => ({ ...lane, items: lane.items.filter(isInView) }));
  const shown = shownLanes.flatMap(({ items }) => items);
  const tabStop = shown.some(({ item }) => item.id === current) ? current : shown[0]?.item.id;

  const roomFor = (unit: Unit) => (unit === 'second' ? TICK_SECONDS : TICK) * size.scale;
  let step = chooseStep(end - start, size.width / roomFor('minute'));
  if (step.unit === 'second') step = chooseStep(end - start, size.width / roomFor('second'));
  const room = roomFor(step.unit);
  const lines = hasAxis ? ticks(start, end, step, { timeZone, locale }) : [];
  const nowAt = hasAxis && now !== undefined && now >= start && now <= end ? at(now) : undefined;
  useLayoutEffect(() => {
    const el = axis.current;
    if (!el) return;
    const measure = () => {
      const scale = Number.parseFloat(getComputedStyle(el).lineHeight) / 16 || 1;
      setSize((s) => (s.width === el.clientWidth && s.scale === scale ? s : { width: el.clientWidth, scale }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // When the time does not fit, it opens at the current moment, not at the start.
  const hasOpened = useRef(false);
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || !axis.current || hasOpened.current || nowAt === undefined) return;
    hasOpened.current = true;
    const names = axis.current.getBoundingClientRect().left - el.getBoundingClientRect().left;
    el.scrollLeft = names + nowAt * axis.current.clientWidth - el.clientWidth * 0.75;
  }, [nowAt, scroller]);

  const activeId = hovered ?? pinned;
  const active = shown.find(({ item }) => item.id === activeId);
  const isOpen = active !== undefined;
  const close = () => {
    setHovered(undefined);
    setPinned(undefined);
  };
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setHovered(undefined);
      setPinned(undefined);
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen]);

  const bar = (id: string) => body.current?.querySelector<HTMLElement>(`[data-lanes-item="${CSS.escape(id)}"]`);

  // React Aria closes a tooltip when the page scrolls, and the browser scrolls to an item that Tab or an arrow moved to. Once
  // the scroll is over, the item in focus gets its tooltip back, if it is still in view.
  const reopen = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(reopen.current), []);
  const closeByScroll = () => {
    const id = document.activeElement?.getAttribute('data-lanes-item');
    close();
    window.clearTimeout(reopen.current);
    reopen.current = window.setTimeout(() => {
      const el = id ? bar(id) : undefined;
      if (!id || !el || !scroller.current || el !== document.activeElement || !el.hasAttribute('data-focus-visible'))
        return;
      const [item, view] = [el.getBoundingClientRect(), scroller.current.getBoundingClientRect()];
      if (item.right > view.left && item.left < view.right) setPinned(id);
    }, SCROLL_END);
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey || !isMoveKey(e.key)) return;
    e.preventDefault();
    const next = neighbour(
      shownLanes.map(({ items }) => items),
      current,
      e.key,
    );
    if (next) bar(next.item.id)?.focus();
  };

  const time = (p: PlacedItem) =>
    p.isOpen
      ? t('lanes.untilNow', { start: format.moment(p.start, p.end - p.start > 86_400_000) })
      : p.start === p.end
        ? format.moment(p.start, true)
        : format.range(p.start, p.end);
  const byId = new Map(all.map((p) => [p.item.id, p]));
  /** “From Researcher”, “To Writer”. Inside one lane the name would say nothing, so it is the other item. */
  const passed = (p: PlacedItem) =>
    handoffs.flatMap(({ from, to }) => {
      const other = byId.get(from === p.item.id ? to : to === p.item.id ? from : '');
      if (!other) return [];
      const name = other.lane === p.lane ? other.item.label : other.lane.name;
      return [t(from === p.item.id ? 'lanes.to' : 'lanes.from', { name })];
    });
  const describe = (p: PlacedItem) =>
    [p.item.label, t(statuses[p.status].label), time(p), p.item.detail, ...passed(p)].filter(Boolean).join(', ');

  if (!lanes.length)
    return (
      <div
        {...props}
        className={cx(
          'w-full rounded-(--shape-agenda-container) border border-secondary bg-primary p-16 text-p2 text-secondary',
          className,
        )}
      >
        {t('lanes.empty')}
      </div>
    );

  return (
    <div
      role="group"
      data-surface="primary"
      {...props}
      className={cx(
        '@container w-full min-w-0 overflow-hidden rounded-(--shape-agenda-container) border border-secondary bg-primary text-primary',
        className,
      )}
    >
      <div
        ref={scroller}
        onScroll={onScroll}
        style={{ ...fade, '--lanes-time': `${hasAxis ? minTimeWidth : 0}px` } as CSSProperties}
        // Names stand over the time on a narrow screen and next to it on a wide one.
        className="scroll-ps-(--lanes-names) overflow-x-auto overscroll-x-contain [--lanes-names:0px] @min-[640px]:[--lanes-names:184px]"
      >
        <div className="isolate min-w-[calc(var(--lanes-names)+var(--lanes-time))]">
          <div aria-hidden className={cx('flex border-b border-secondary', !hasAxis && 'hidden')}>
            <div className="sticky inset-s-0 z-3 w-(--lanes-names) shrink-0 bg-primary" />
            <div className="min-w-0 flex-1 px-16 py-8 text-p3 text-secondary tabular-nums">
              <div ref={axis} className="relative h-[1lh]">
                <AxisTexts
                  lines={lines.map((time) => ({ at: at(time), text: format.tick(time, step) }))}
                  nowAt={nowAt}
                  nowText={t(isClock(step) ? 'lanes.now' : 'lanes.today')}
                  room={room / size.width}
                  badge={(BADGE * size.scale) / size.width}
                  end={1 + PADDING / size.width}
                />
              </div>
            </div>
          </div>
          <div ref={body} className="relative" onKeyDown={onKeyDown}>
            {/* All lines lie under the items, so they never cross a text. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 inset-s-(--lanes-names) inset-e-0 -z-1 px-16"
            >
              <div className="relative h-full">
                {lines.map((time) => (
                  <span
                    key={time}
                    className="absolute inset-y-0 border-s border-secondary opacity-50"
                    style={{ insetInlineStart: percent(at(time)) }}
                  />
                ))}
                {nowAt !== undefined && (
                  <span
                    data-lanes-now
                    className="absolute inset-y-0 w-2 -translate-x-1/2 forced-edge bg-accent"
                    style={{ insetInlineStart: percent(nowAt) }}
                  />
                )}
              </div>
            </div>
            <Handoffs container={body} handoffs={handoffs} activeId={activeId} />
            <ul className="m-0 flex list-none flex-col p-0">
              {shownLanes.map(({ lane, items, count }) => (
                <li key={lane.id} className="flex flex-col border-secondary not-last:border-b @min-[640px]:flex-row">
                  <div className="sticky inset-s-0 z-3 flex w-fit max-w-[100cqi] shrink-0 items-start gap-8 rounded-ee-8 bg-primary ps-16 pe-8 pt-8 @min-[640px]:w-(--lanes-names) @min-[640px]:rounded-none @min-[640px]:py-12">
                    {lane.avatar && (
                      <span aria-hidden className="flex shrink-0">
                        {lane.avatar}
                      </span>
                    )}
                    <span className="min-w-0 py-2 text-p2 font-medium wrap-break-word">{lane.name}</span>
                  </div>
                  <div className="min-w-0 flex-1 px-16 py-8 text-p3">
                    <ul
                      aria-label={lane.name}
                      className="relative m-0 list-none p-0"
                      style={{ height: `calc(${count} * ${ROW} - 4px)` }}
                    >
                      {items.map((p) => {
                        const { id } = p.item;
                        return (
                          <li
                            key={id}
                            className="@container absolute min-w-6"
                            style={{
                              insetInlineStart: percent(at(p.start)),
                              width: percent(at(p.end) - at(p.start)),
                              top: `calc(${p.row} * ${ROW})`,
                              height: BAR,
                            }}
                          >
                            <LanesBar
                              placed={p}
                              label={describe(p)}
                              isTabStop={id === tabStop}
                              isCutAtStart={p.start < start}
                              isCutAtEnd={p.end > end}
                              onHoverChange={(isHovered) => setHovered(isHovered ? id : undefined)}
                              onFocusChange={(isFocused) => {
                                if (isFocused) setCurrent(id);
                                setPinned(isFocused ? id : undefined);
                              }}
                              onPress={() => {
                                if (!onAction) return setPinned(id);
                                close();
                                onAction(p.item);
                              }}
                            />
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <LanesTooltip
        target={() => (active && bar(active.item.id)) || null}
        placed={active}
        time={active && time(active)}
        duration={active && format.duration(active.end - active.start)}
        passed={active && passed(active)}
        onClose={closeByScroll}
      />
    </div>
  );
}
