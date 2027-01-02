import { createContext, useContext, useId, useMemo, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { Button, Link } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';
import { ActivityFeedChanges, type ActivityFeedChange } from './ActivityFeedChanges';
import { ItemContext } from './context';

export type ActivityFeedVariant = 'plain' | 'connected';
export type ActivityFeedSize = 'sm' | 'md';
export type ActivityFeedColor = 'default' | 'accent' | 'success' | 'warning' | 'danger';

interface FeedContextValue {
  variant: ActivityFeedVariant;
  size: ActivityFeedSize;
}
const FeedContext = createContext<FeedContextValue>({ variant: 'plain', size: 'md' });

export interface ActivityFeedProps extends HTMLAttributes<HTMLUListElement> {
  /** `plain` for notifications. `connected` joins the events with a line, for the history of one thing. */
  variant?: ActivityFeedVariant;
  /** `md` takes an Avatar of 40, `sm` an Avatar of 32: for a popover or a side panel. */
  size?: ActivityFeedSize;
  /** `ActivityFeedItem`s, or `ActivityFeedGroup`s with the items of one day each. */
  children?: ReactNode;
}

/** Who did what and when, with a mark on what has not been read. For notifications and history. */
export function ActivityFeed({ variant = 'plain', size = 'md', className, ...props }: ActivityFeedProps) {
  return (
    <FeedContext.Provider value={{ variant, size }}>
      <ul {...props} className={cx('m-0 flex list-none flex-col p-0', className)} />
    </FeedContext.Provider>
  );
}

const sizes = {
  sm: {
    row: 'gap-8 p-8',
    heading: 'px-8 text-p3',
    text: 'text-p3',
    time: 'text-c2 font-normal',
    disc: 'size-32 [&_svg]:size-16',
    badge: 'size-18 [&_svg]:size-10',
    // From 4 px under the avatar to 4 px over the next one. The line starts in the middle of the avatar.
    line: 'inset-s-23 top-44 -bottom-4',
  },
  md: {
    row: 'gap-12 p-12',
    heading: 'px-12 text-p2',
    text: 'text-p2',
    time: 'text-p3',
    disc: 'size-40 [&_svg]:size-20',
    badge: 'size-20 [&_svg]:size-12',
    line: 'inset-s-31 top-56 -bottom-8',
  },
} satisfies Record<ActivityFeedSize, Record<string, string>>;

export interface ActivityFeedGroupProps extends Omit<HTMLAttributes<HTMLLIElement>, 'title'> {
  /** The day or another heading: “Today”, “Yesterday”, “March 12”. */
  title: ReactNode;
  /** Level of the heading, so the page keeps its order: 3 inside a section with its own title. */
  titleLevel?: 2 | 3 | 4;
  /** `ActivityFeedItem`s. */
  children?: ReactNode;
}

/** The events of one day under a heading. */
export function ActivityFeedGroup({ title, titleLevel = 3, className, children, ...props }: ActivityFeedGroupProps) {
  const { size } = useContext(FeedContext);
  const id = useId();
  const Title = `h${titleLevel}` as const;
  return (
    <li {...props} className={cx('not-first:pt-16', className)}>
      <Title id={id} className={cx('m-0 pb-4 font-medium text-secondary', sizes[size].heading)}>
        {title}
      </Title>
      <ul aria-labelledby={id} className="m-0 flex list-none flex-col p-0">
        {children}
      </ul>
    </li>
  );
}

const discColors: Record<ActivityFeedColor, string> = {
  default: 'bg-fill-secondary text-icon-primary',
  accent: 'bg-fill-selected text-icon-accent',
  success: 'bg-status-success-subtle text-status-success',
  warning: 'bg-status-warning-subtle text-status-warning',
  danger: 'bg-status-danger-subtle text-status-danger',
};
const badgeColors: Record<ActivityFeedColor, string> = {
  default: 'bg-fill-tertiary text-icon-primary',
  accent: 'bg-accent text-on-color',
  success: 'bg-status-success text-on-color',
  warning: 'bg-status-warning-strong text-on-warning-strong',
  danger: 'bg-status-danger text-on-color',
};

export interface ActivityFeedItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'color'> {
  /** Who: a person, a team or a service. Leave it out when nobody did it: “Your plan renews tomorrow”. */
  actor?: ReactNode;
  /** What happened, after the name: `commented on <strong>Home screen</strong>`. */
  action: ReactNode;
  /** When: “5 min ago”, “9:12 AM”. */
  time?: ReactNode;
  /** Machine-readable value for the `<time>` element, for example `2026-03-14T09:12`. */
  dateTime?: string;
  /** An `Avatar` of 40 px, in a small feed 32 px. Hidden from screen readers: the name is in `actor`. */
  avatar?: ReactNode;
  /** The kind of event: a small badge on the avatar, or a round icon in its place when there is no avatar. */
  icon?: ReactNode;
  /** Color of the icon. */
  color?: ActivityFeedColor;
  /** Not read yet: a dot at the end, and “unread” for screen readers. `false` keeps the place of the dot, so the text doesn’t move when it goes. */
  isUnread?: boolean;
  /** The text of a comment or other details. Two lines at most. */
  description?: ReactNode;
  /** “Before → after”, a line for each value that has changed. */
  changes?: readonly ActivityFeedChange[];
  /** The event was undone: its text is crossed out and “Undone” stands next to the time. */
  isUndone?: boolean;
  /** Makes the row a link. */
  href?: string;
  /** Called when the row is pressed: open the event and mark it as read. */
  onPress?: () => void;
  /** Under the text: buttons such as “Accept” and “Decline”, an `ActivityFeedUndo`, or an attachment. */
  children?: ReactNode;
}

/** One event. With `href` or `onPress` the whole row is pressable, and the buttons inside keep their own press. */
export function ActivityFeedItem({
  actor,
  action,
  time,
  dateTime,
  avatar,
  icon,
  color = 'default',
  isUnread,
  description,
  changes,
  isUndone = false,
  href,
  onPress,
  className,
  children,
  ...props
}: ActivityFeedItemProps) {
  const { variant, size } = useContext(FeedContext);
  const t = useMessages();
  const s = sizes[size];
  const sentenceId = useId();
  const undoneRef = useRef<HTMLSpanElement>(null);
  const item = useMemo(() => ({ isUndone, sentenceId, undoneRef }), [isUndone, sentenceId]);
  const sentence = (
    <>
      <span id={sentenceId} className={cx(isUndone && 'text-secondary line-through [&_*]:text-secondary!')}>
        {actor && <span className="font-medium text-primary">{actor}</span>}
        {actor && ' '}
        {action}
      </span>
      {isUnread && <span className="sr-only">, {t('activityFeed.unread')}</span>}
    </>
  );
  // The press zone of the sentence covers the row, so the buttons under it are not nested in another button.
  const press =
    'cursor-default text-start outline-none after:absolute after:inset-0 after:rounded-(--shape-list-view-item-container) data-focus-visible:after:focus-ring-inset';
  return (
    <li
      {...props}
      className={cx(
        'group/activity relative flex rounded-(--shape-list-view-item-container) transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none',
        'has-[>div>div>p>[data-hovered]]:state-hover has-[>div>div>p>[data-pressed]]:state-pressed',
        s.row,
        className,
      )}
    >
      {(avatar || icon) && (
        <span aria-hidden className="relative flex shrink-0 self-start">
          {avatar}
          {icon && (
            <span
              className={cx(
                'flex items-center justify-center rounded-full',
                avatar
                  ? `absolute -inset-e-4 -bottom-4 border-2 border-surface ${s.badge} ${badgeColors[color]}`
                  : `forced-edge ${s.disc} ${discColors[color]}`,
              )}
            >
              {icon}
            </span>
          )}
        </span>
      )}
      {variant === 'connected' && (
        <span
          aria-hidden
          className={cx('absolute w-2 rounded-full bg-(--border-color-primary) group-last/activity:hidden', s.line)}
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className={cx('flex gap-12', s.text)}>
          <p
            className={cx(
              'm-0 min-w-0 flex-1 wrap-break-word [&_strong]:font-medium [&_strong]:text-primary',
              actor ? 'text-secondary' : 'text-primary',
            )}
          >
            {href ? (
              <Link href={href} onPress={onPress} className={press}>
                {sentence}
              </Link>
            ) : onPress ? (
              <Button onPress={onPress} className={cx(press, 'max-w-full wrap-break-word')}>
                {sentence}
              </Button>
            ) : (
              sentence
            )}
          </p>
          {isUnread !== undefined && (
            <span aria-hidden className="flex h-[1lh] items-center">
              <span
                data-unread={isUnread || undefined}
                className="size-8 scale-50 rounded-full bg-accent opacity-0 transition-[opacity,scale] duration-(--duration-medium) ease-standard data-unread:scale-100 data-unread:opacity-100 motion-reduce:transition-opacity"
              />
            </span>
          )}
        </div>
        {(time || isUndone) && (
          <div className={cx('flex flex-wrap gap-x-8 text-secondary', s.time)}>
            {time && <time dateTime={dateTime}>{time}</time>}
            {isUndone && (
              <span
                ref={undoneRef}
                tabIndex={-1}
                className="rounded-4 font-medium outline-none focus-visible:focus-ring"
              >
                {t('activityFeed.undone')}
              </span>
            )}
          </div>
        )}
        {description && (
          <p className={cx('m-0 mt-4 line-clamp-2 wrap-break-word text-primary', s.text)}>{description}</p>
        )}
        {changes && changes.length > 0 && (
          <ActivityFeedChanges changes={changes} isUndone={isUndone} className={s.text} />
        )}
        {children && (
          <div className="pointer-events-none relative z-1 mt-8 flex flex-wrap gap-8 *:pointer-events-auto empty:hidden">
            <ItemContext.Provider value={item}>{children}</ItemContext.Provider>
          </div>
        )}
      </div>
    </li>
  );
}
