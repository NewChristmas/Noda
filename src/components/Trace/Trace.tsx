import { createContext, useContext, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { Button as AriaButton, Disclosure, DisclosurePanel, type DisclosureProps } from 'react-aria-components';
import { CaretRight } from 'lucevias';
import { SPRING } from '../../utils/spring';
import { TextShimmer } from '../TextShimmer/TextShimmer';

export type TraceStatus = 'complete' | 'running' | 'error' | 'pending';

const StatusContext = createContext<TraceStatus>('complete');

const motion = 'transition-[height,transform] duration-[400ms] ease-(--accordion-spring) motion-reduce:transition-none';

/** A list of `TraceLine`s, 8 apart. A line wrapped in a link or button gets the focus ring on the wrapper. */
export function Trace({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={`flex w-full min-w-0 flex-col gap-8 *:has-[>[data-slot=trace-line]]:w-fit *:has-[>[data-slot=trace-line]]:max-w-full *:has-[>[data-slot=trace-line]]:rounded-(--shape-trace-line) *:has-[>[data-slot=trace-line]]:outline-none *:has-[>[data-slot=trace-line]]:focus-visible:focus-ring ${className}`}
    />
  );
}

export interface TraceLineProps extends HTMLAttributes<HTMLSpanElement> {
  /** Figma "Status". `running` shimmers the title, `error` turns text and icon red, `pending` is 60% opaque. */
  status?: TraceStatus;
}

/** One step: `TraceIcon`, `TraceTitle`, optional `TraceDescription`. */
export function TraceLine({ status = 'complete', className = '', ...props }: TraceLineProps) {
  return (
    <StatusContext.Provider value={status}>
      <span
        {...props}
        data-slot="trace-line"
        data-status={status}
        className={`group/line flex w-fit max-w-full min-w-0 items-center gap-8 text-p2 text-secondary transition-colors in-[a,button]:cursor-default in-[a:hover,button:hover]:text-primary data-[status=error]:text-status-danger data-[status=error]:in-[a:hover,button:hover]:text-status-danger data-[status=pending]:opacity-80 ${className}`}
      />
    </StatusContext.Provider>
  );
}

/** Leading or trailing 16 px icon. Decorative. */
export function TraceIcon({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      {...props}
      data-slot="trace-icon"
      aria-hidden
      className={`flex size-16 shrink-0 items-center justify-center text-icon-secondary group-data-[status=error]/line:text-status-danger [&_svg]:pointer-events-none [&_svg]:size-16 [[data-slot=trace-title]~&]:-ml-4 ${className}`}
    />
  );
}

/** One line. It gives way to the description first, down to a few letters: a time next to it stays whole. */
export function TraceTitle({ children, className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  const status = useContext(StatusContext);
  return (
    <span
      {...props}
      data-slot="trace-title"
      className={`min-w-0 shrink-9999 truncate has-[~[data-slot=trace-description]]:min-w-40 ${className}`}
    >
      {status === 'running' ? <TextShimmer className="inline!">{children}</TextShimmer> : children}
    </span>
  );
}

export function TraceDescription({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      {...props}
      data-slot="trace-description"
      className={`min-w-0 truncate text-tertiary tabular-nums ${className}`}
    />
  );
}

export interface TraceCollapsibleProps
  extends Omit<DisclosureProps, 'isExpanded' | 'defaultExpanded' | 'onExpandedChange' | 'children' | 'className'> {
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
  className?: string;
}

/** A line that expands: `TraceCollapsibleTrigger` (holds a `TraceLine`) and `TraceCollapsibleContent`. */
export function TraceCollapsible({ open, defaultOpen, onOpenChange, className = '', ...props }: TraceCollapsibleProps) {
  return (
    <Disclosure
      {...props}
      isExpanded={open}
      defaultExpanded={defaultOpen}
      onExpandedChange={onOpenChange}
      style={{ '--accordion-spring': SPRING } as CSSProperties}
      className={`group flex w-full min-w-0 flex-col ${className}`}
    />
  );
}

export function TraceCollapsibleTrigger({ children }: { children: ReactNode }) {
  return (
    <AriaButton
      slot="trigger"
      className="group/trigger hit-area flex w-fit max-w-full min-w-0 cursor-default items-center gap-4 rounded-(--shape-trace-line) text-left text-secondary outline-none transition-colors data-focus-visible:focus-ring data-hovered:text-primary"
    >
      {children}
      <span
        aria-hidden
        className={`flex size-16 shrink-0 items-center justify-center text-icon-secondary group-has-[[data-status=error]]/trigger:text-status-danger group-data-expanded:rotate-90 ${motion}`}
      >
        <CaretRight className="size-16" />
      </span>
    </AriaButton>
  );
}

export function TraceCollapsibleContent({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <DisclosurePanel className={`h-(--disclosure-panel-height) min-w-0 overflow-hidden ${motion}`}>
      <div
        className={`mt-8 mb-4 ml-8 min-w-0 border-l border-secondary pr-4 pl-16 text-p2 wrap-break-word text-secondary ${className}`}
      >
        {children}
      </div>
    </DisclosurePanel>
  );
}
