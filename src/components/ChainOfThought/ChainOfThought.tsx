import { useState, type ReactNode } from 'react';
import { CheckCircle, CircleNotch, WarningCircle } from 'lucevias';
import { Badge, type BadgeProps } from '../Badge/Badge';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
  type TraceStatus,
} from '../Trace/Trace';

/** Figma "Status icon": check-circle done, circle-notch running, warning-circle error. Shared by Task and Plan. */
export function StatusIcon({ status = 'complete' }: { status?: TraceStatus }) {
  if (status === 'error') return <WarningCircle />;
  if (status === 'running') return <CircleNotch className="animate-spin motion-reduce:animate-none" />;
  return <CheckCircle />;
}

export interface StatusCollapsibleProps {
  status?: TraceStatus;
  /** Leading icon of the summary line. Defaults to the status icon. */
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Keep the content mounted while closed, so its own open state survives. Default true. */
  keepMounted?: boolean;
  /** Extra classes for the content rule (for example `flex flex-col gap-12`). */
  contentClassName?: string;
  children?: ReactNode;
  className?: string;
}

/** A `Trace` with one summary line (icon, title, description, caret) that expands to its content. The base of Chain of Thought, Task, Plan and Queue. */
export function StatusCollapsible({
  status,
  icon,
  title,
  description,
  open,
  defaultOpen,
  onOpenChange,
  keepMounted = true,
  contentClassName,
  children,
  className,
}: StatusCollapsibleProps) {
  const [inner, setInner] = useState(!!defaultOpen);
  const isOpen = open ?? inner;
  return (
    <Trace className={className}>
      <TraceCollapsible
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={(next) => {
          setInner(next);
          onOpenChange?.(next);
        }}
      >
        <TraceCollapsibleTrigger>
          <TraceLine status={status}>
            <TraceIcon>{icon ?? <StatusIcon status={status} />}</TraceIcon>
            <TraceTitle>{title}</TraceTitle>
            {description != null && <TraceDescription>{description}</TraceDescription>}
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent className={contentClassName}>
          {(keepMounted || isOpen) && children}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}

/** A step line; with `children` it becomes a row that expands to show them. */
export function StepRow({
  line,
  defaultOpen,
  children,
}: {
  line: ReactNode;
  defaultOpen?: boolean;
  children?: ReactNode;
}) {
  if (children == null || children === false) return <>{line}</>;
  return (
    <TraceCollapsible defaultOpen={defaultOpen}>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent>{children}</TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

export interface ChainOfThoughtProps {
  /** Figma "Status": `running` shimmers the summary, `error` turns it red. Done is the default. */
  status?: TraceStatus;
  /** Figma "Summary": "Researching", then "Researched in 3 steps". */
  title: ReactNode;
  /** Figma "Expanded", controlled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Steps keep their own open state when the summary closes. Default true. */
  keepMounted?: boolean;
  /** `ChainOfThoughtStep`s (or any `TraceLine`). */
  children?: ReactNode;
  className?: string;
}

/** A summary line that expands into the steps an agent took: a Trace Collapsible of Trace Lines. */
export function ChainOfThought({ children, ...props }: ChainOfThoughtProps) {
  return (
    <StatusCollapsible {...props}>
      <Trace>{children}</Trace>
    </StatusCollapsible>
  );
}

export interface ChainOfThoughtStepProps {
  /** Figma "Steps": `running`, `error`, `pending`; done is the default. */
  status?: TraceStatus;
  /** Defaults to the status icon. */
  icon?: ReactNode;
  /** The title, in the tense of the status: "Searching …", "Searched …", "Failed to search …". */
  title: ReactNode;
  description?: ReactNode;
  /** Starts open when it has `children`. */
  defaultOpen?: boolean;
  /** Detail shown when the step is opened, for example `ChainOfThoughtSearchResults`. */
  children?: ReactNode;
}

export function ChainOfThoughtStep({
  status,
  icon,
  title,
  description,
  defaultOpen,
  children,
}: ChainOfThoughtStepProps) {
  return (
    <StepRow
      line={
        <TraceLine status={status}>
          <TraceIcon>{icon ?? <StatusIcon status={status} />}</TraceIcon>
          <TraceTitle>{title}</TraceTitle>
          {description != null && <TraceDescription>{description}</TraceDescription>}
        </TraceLine>
      }
      defaultOpen={defaultOpen}
    >
      {children}
    </StepRow>
  );
}

/** Figma "Search results": wraps `ChainOfThoughtSearchResult`s, gap 6. */
export function ChainOfThoughtSearchResults({ children }: { children?: ReactNode }) {
  return <div className="flex flex-wrap gap-8">{children}</div>;
}

/** One web result: a Badge (soft, sm), usually the hostname. */
export function ChainOfThoughtSearchResult(props: Omit<BadgeProps, 'variant' | 'size' | 'color'>) {
  return <Badge {...props} variant="soft" size="sm" />;
}
