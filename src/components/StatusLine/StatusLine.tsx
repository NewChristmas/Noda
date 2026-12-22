import type { HTMLAttributes, ReactNode } from 'react';
import { ClockCounterClockwise, WifiSlash } from 'lucevias';
import { Spinner } from '../Spinner/Spinner';

export type StatusLineType = 'offline' | 'updating' | 'stale';

export interface StatusLineProps extends HTMLAttributes<HTMLParagraphElement> {
  /** Figma "Type": offline (no connection), updating (fresh data is loading), stale (data is old). */
  type?: StatusLineType;
  /** Figma "Text": what happened and how old the data is, e.g. "No connection · data from 14:20". */
  children: ReactNode;
  /** Figma "Action": one `Link size="md"`, e.g. Retry or Refresh. */
  action?: ReactNode;
}

const icons: Record<StatusLineType, ReactNode> = {
  offline: <WifiSlash />,
  // The line itself is the live region, so the spinner stays silent.
  updating: <Spinner size="sm" aria-label="" />,
  stale: <ClockCounterClockwise />,
};

/** Figma Status Line: a quiet line above content saying the data may be out of date. Not for errors that block work (use Alert or Empty State). */
export function StatusLine({ type = 'offline', children, action, className = '', ...props }: StatusLineProps) {
  return (
    <p
      role="status"
      aria-live="polite"
      {...props}
      className={`m-0 flex items-center gap-8 text-p2 text-secondary ${className}`}
    >
      <span aria-hidden className="flex shrink-0 text-icon-secondary [&_svg]:size-16">
        {icons[type]}
      </span>
      <span className="min-w-0">{children}</span>
      {action}
    </p>
  );
}
