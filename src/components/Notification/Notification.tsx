import type { HTMLAttributes, ReactNode } from 'react';

export type NotificationVariant = 'primary' | 'secondary' | 'soft';
export type NotificationColor = 'default' | 'accent' | 'success' | 'warning' | 'danger';
export type NotificationSize = 'sm' | 'md' | 'lg';
export type NotificationShape = 'circle' | 'square';
export type NotificationPlacement = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

export interface NotificationProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: NotificationVariant;
  color?: NotificationColor;
  size?: NotificationSize;
  /** Figma "Label": a number, text or `99+`. Empty renders a dot. */
  children?: ReactNode;
}

const colors: Record<NotificationVariant, Record<NotificationColor, string>> = {
  primary: {
    default: 'bg-inverse text-inverse',
    accent: 'bg-accent text-on-color',
    success: 'bg-status-success text-on-color',
    // Same strong warning fill as Badge solid: white on the light yellow status fill fails contrast.
    warning: 'bg-status-warning-strong text-on-warning-strong',
    danger: 'bg-status-danger text-on-color',
  },
  secondary: {
    default: 'bg-fill-tertiary text-primary',
    accent: 'bg-fill-tertiary text-accent',
    success: 'bg-fill-tertiary text-status-success',
    warning: 'bg-fill-tertiary text-status-warning',
    danger: 'bg-fill-tertiary text-status-danger',
  },
  soft: {
    default: 'bg-fill-secondary text-secondary',
    accent: 'bg-fill-selected text-accent',
    success: 'bg-status-success-subtle text-status-success',
    warning: 'bg-status-warning-subtle text-status-warning',
    danger: 'bg-status-danger-subtle text-status-danger',
  },
};

// Label: fixed height, width grows, never narrower than the height. Dot: 8 / 10 / 12.
const sizes: Record<NotificationSize, { label: string; dot: string }> = {
  sm: { label: '[--notification-size:16px] h-16 min-w-16 px-4 text-c2', dot: '[--notification-size:8px] size-8' },
  md: { label: '[--notification-size:20px] h-20 min-w-20 px-4 text-c2', dot: '[--notification-size:10px] size-10' },
  lg: { label: '[--notification-size:24px] h-24 min-w-24 px-8 text-c1', dot: '[--notification-size:12px] size-12' },
};

export function Notification({
  variant = 'primary',
  color = 'default',
  size = 'md',
  className = '',
  children,
  ...props
}: NotificationProps) {
  const dot = children === undefined || children === null || children === '' || children === false;
  return (
    <span
      // Visual only: the element it sits on carries the meaning (put the count in its aria-label).
      aria-hidden
      {...props}
      className={`inline-flex shrink-0 forced-edge items-center justify-center rounded-(--shape-notification-container) font-semibold whitespace-nowrap enter-pop [--enter-duration:var(--duration-slow)] ${colors[variant][color]} ${dot ? sizes[size].dot : sizes[size].label} ${className}`}
    >
      {/* A new count pops in, so a change is noticed without reading the number. */}
      {dot ? (
        children
      ) : (
        <span key={String(children)} className="inline-block enter-pop">
          {children}
        </span>
      )}
    </span>
  );
}

export interface NotificationAnchorProps extends HTMLAttributes<HTMLSpanElement> {
  placement?: NotificationPlacement;
  /** Outline of the child. Found by itself for an Avatar and any child with the class `rounded-full`; set it for other round elements. */
  shape?: NotificationShape;
  /** The Notification, usually `<Notification>5</Notification>`. */
  notification: ReactNode;
  /** Figma "Slot": an Avatar, Icon Button, icon or any element. */
  children: ReactNode;
}

// A round child has nothing at the corner of its box: its outline crosses the diagonal at (1 - 1/√2) / 2 of the size.
const insets: Record<NotificationShape | 'auto', string> = {
  circle: '[--notification-inset:14.65%]',
  square: '[--notification-inset:10%]',
  auto: '[--notification-inset:10%] has-[>.rounded-full]:[--notification-inset:14.65%]',
};

// The center of a dot or a one-digit count lies on the outline; a longer label grows away from the child.
const sides = {
  right: 'left-[calc(100%-var(--notification-inset))] *:-ml-[calc(var(--notification-size,0px)/2)]',
  left: 'right-[calc(100%-var(--notification-inset))] *:-mr-[calc(var(--notification-size,0px)/2)]',
};
const placements: Record<NotificationPlacement, string> = {
  'top-right': `top-(--notification-inset) -translate-y-1/2 ${sides.right}`,
  'top-left': `top-(--notification-inset) -translate-y-1/2 ${sides.left}`,
  'bottom-right': `bottom-(--notification-inset) translate-y-1/2 ${sides.right}`,
  'bottom-left': `bottom-(--notification-inset) translate-y-1/2 ${sides.left}`,
};

/** Puts a Notification on the outline of its child, round or square. */
export function NotificationAnchor({
  placement = 'top-right',
  shape,
  notification,
  children,
  className = '',
  ...props
}: NotificationAnchorProps) {
  return (
    <span {...props} className={`relative inline-flex shrink-0 ${insets[shape ?? 'auto']} ${className}`}>
      {children}
      <span className={`absolute flex w-max ${placements[placement]}`}>{notification}</span>
    </span>
  );
}

Notification.Anchor = NotificationAnchor;
