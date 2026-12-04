import type { ReactNode } from 'react';
import { Trace, TraceIcon, TraceLine, TraceTitle, type TraceStatus } from '../Trace/Trace';
import { StatusCollapsible } from '../ChainOfThought/ChainOfThought';

export interface TaskProps {
  /** Figma "Status": `running`, `error`, done (omitted). Picks the title icon. */
  status?: TraceStatus;
  /** Figma "Task title": present tense while running ("Updating …"), past once done ("Updated …"). */
  title: ReactNode;
  /** Figma "Expanded", controlled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Steps keep their open state when the task closes. Default true. */
  keepMounted?: boolean;
  /** `TaskStep`s. */
  children?: ReactNode;
  className?: string;
}

/** The steps an agent takes as it takes them: a Trace Collapsible whose steps are icon-less Trace Lines. */
export function Task({ children, ...props }: TaskProps) {
  return (
    <StatusCollapsible {...props}>
      <Trace>{children}</Trace>
    </StatusCollapsible>
  );
}

export interface TaskStepProps {
  /** Figma "Steps": `running`, `error`, done (omitted). */
  status?: TraceStatus;
  /** Leading icon (the shadcn usage shows a search or file icon). Default none. */
  icon?: ReactNode;
  /** Makes the step a link, for example "Read app/page.tsx". */
  href?: string;
  children: ReactNode;
}

/** One step: a Trace Line, icon-less by default. */
export function TaskStep({ status, icon, href, children }: TaskStepProps) {
  const line = (
    <TraceLine status={status}>
      {icon && <TraceIcon>{icon}</TraceIcon>}
      <TraceTitle>{children}</TraceTitle>
    </TraceLine>
  );
  return href ? <a href={href}>{line}</a> : line;
}
