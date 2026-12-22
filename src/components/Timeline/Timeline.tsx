import {
  Children,
  createContext,
  Fragment,
  isValidElement,
  useContext,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { Check } from 'lucevias';

export type TimelineSize = 'sm' | 'md' | 'lg';
export type TimelineDensity = 'comfortable' | 'compact';
export type TimelineAxis = 'start' | 'center';
export type TimelinePlacement = 'end' | 'start' | 'alternate';
export type TimelineMarker = 'dot' | 'icon';
export type TimelineColor = 'default' | 'current' | 'success' | 'warning' | 'danger' | 'muted';
export type TimelineSide = 'start' | 'end';

interface TimelineContextValue {
  size: TimelineSize;
  density: TimelineDensity;
  axis: TimelineAxis;
  side: TimelineSide;
  isLast: boolean;
}
const TimelineContext = createContext<TimelineContextValue>({
  size: 'md',
  density: 'comfortable',
  axis: 'start',
  side: 'end',
  isLast: false,
});

export interface TimelineProps extends HTMLAttributes<HTMLOListElement> {
  size?: TimelineSize;
  density?: TimelineDensity;
  /** Where the rail sits: at the start of the list, or in the center with events on one or both sides. */
  axis?: TimelineAxis;
  /** Side of the rail the events sit on. Only with `axis="center"`; `alternate` swaps sides per event. */
  placement?: TimelinePlacement;
}

// Children as a flat list, with fragments unwrapped, so `<>{items}</>` counts as several events.
const flatten = (node: ReactNode): ReactNode[] =>
  Children.toArray(node).flatMap((c) =>
    isValidElement<{ children?: ReactNode }>(c) && c.type === Fragment ? flatten(c.props.children) : [c],
  );

/** A vertical list of events in time order. The last item drops its connector. */
export function Timeline({
  size = 'md',
  density = 'comfortable',
  axis = 'start',
  placement = 'end',
  className = '',
  children,
  ...props
}: TimelineProps) {
  const items = flatten(children);
  return (
    <ol {...props} className={`m-0 flex list-none flex-col p-0 ${className}`}>
      {items.map((child, i) => {
        const side: TimelineSide =
          axis === 'start' ? 'end' : placement === 'alternate' ? (i % 2 ? 'start' : 'end') : placement;
        return (
          <TimelineContext.Provider key={i} value={{ size, density, axis, side, isLast: i === items.length - 1 }}>
            {child}
          </TimelineContext.Provider>
        );
      })}
    </ol>
  );
}

const sizes: Record<
  TimelineSize,
  { marker: string; dot: string; icon: string; title: string; time: string; text: string }
> = {
  sm: { marker: 'size-16', dot: 'size-8', icon: '[&>svg]:size-10', title: 'text-p3', time: 'text-c2', text: 'text-p3' },
  md: {
    marker: 'size-24',
    dot: 'size-10',
    icon: '[&>svg]:size-14',
    title: 'text-p2',
    time: 'text-p3',
    text: 'text-p2',
  },
  lg: {
    marker: 'size-32',
    dot: 'size-12',
    icon: '[&>svg]:size-18',
    title: 'text-p1',
    time: 'text-p2',
    text: 'text-p1',
  },
};

// Figma: dot is fg/{status}, the icon badge bg/{status}-subtle with an fg/{status} glyph.
const dotColors: Record<TimelineColor, string> = {
  default: 'bg-(--border-color-strong)',
  current: 'bg-(--color-icon-accent)',
  success: 'bg-(--color-icon-status-success)',
  warning: 'bg-(--color-icon-status-warning)',
  danger: 'bg-(--color-icon-status-danger)',
  muted: 'bg-icon-tertiary',
};
const badgeColors: Record<TimelineColor, string> = {
  default: 'bg-secondary text-icon-secondary',
  current: 'bg-accent-subtle text-icon-accent',
  success: 'bg-status-success-subtle text-icon-status-success',
  warning: 'bg-status-warning-subtle text-icon-status-warning',
  danger: 'bg-status-danger-subtle text-icon-status-danger',
  muted: 'bg-secondary text-icon-tertiary',
};

export interface TimelineItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'title'> {
  /** Figma "Marker". */
  marker?: TimelineMarker;
  /** Figma "Status". */
  color?: TimelineColor;
  title: ReactNode;
  /** Figma "Time": shown beside the title. */
  time?: ReactNode;
  /** Machine-readable value for the `<time>` element, for example `2026-03-14T09:12`. */
  dateTime?: string;
  description?: ReactNode;
  /** Figma "Icon": glyph of the icon marker. */
  icon?: ReactNode;
  /** Figma "Connector" off. Set automatically on the last child of a Timeline. */
  isLast?: boolean;
  /** Figma "Item Side". Overrides the side chosen by the Timeline `placement`. */
  side?: TimelineSide;
  /** Figma "Content": slot for cards and buttons under the description. */
  children?: ReactNode;
}

export function TimelineItem({
  marker = 'dot',
  color = 'default',
  title,
  time,
  dateTime,
  description,
  icon,
  isLast,
  side,
  className = '',
  children,
  ...props
}: TimelineItemProps) {
  const ctx = useContext(TimelineContext);
  const { size, density, axis } = ctx;
  const last = isLast ?? ctx.isLast;
  const sideOf = side ?? ctx.side;
  const s = sizes[size];
  const start = axis === 'center' && sideOf === 'start';
  const col =
    axis === 'start'
      ? ['col-start-1', 'col-start-2']
      : start
        ? ['col-start-2', 'col-start-1']
        : ['col-start-2', 'col-start-3'];
  return (
    <li
      {...props}
      className={`grid gap-x-12 ${axis === 'start' ? 'grid-cols-[auto_1fr]' : 'grid-cols-[1fr_auto_1fr]'} ${className}`}
    >
      <div aria-hidden className={`${col[0]} row-start-1 flex flex-col items-center gap-4`}>
        <div
          className={`flex shrink-0 items-center justify-center rounded-full ${s.marker} ${marker === 'icon' ? `${badgeColors[color]} ${s.icon}` : ''}`}
        >
          {marker === 'icon' ? (icon ?? <Check />) : <span className={`rounded-full ${s.dot} ${dotColors[color]}`} />}
        </div>
        {!last && (
          <div
            className={`w-2 flex-1 rounded-full bg-(--border-color-primary) ${density === 'compact' ? 'min-h-24' : 'min-h-40'}`}
          />
        )}
      </div>
      <div
        className={`${col[1]} row-start-1 flex min-w-0 flex-col gap-2 pt-2 ${last ? '' : density === 'compact' ? 'pb-8' : 'pb-24'} ${start ? 'items-end text-right' : ''}`}
      >
        <div className={`flex items-baseline gap-8 ${start ? 'flex-row-reverse' : ''}`}>
          <span className={`${s.title} font-medium text-primary ${start ? '' : 'flex-1'}`}>{title}</span>
          {time && (
            <time dateTime={dateTime} className={`${s.time} shrink-0 text-secondary`}>
              {time}
            </time>
          )}
        </div>
        {description && <p className={`m-0 ${s.text} text-secondary`}>{description}</p>}
        {children && <div className={`flex flex-col gap-8 pt-8 ${start ? 'items-end' : ''}`}>{children}</div>}
      </div>
    </li>
  );
}
