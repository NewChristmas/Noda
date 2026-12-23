import { Children, type ReactNode } from 'react';
import { CheckCircle, Circle, ListChecks, ListDashes, Record } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { Trace, TraceIcon, TraceLine, TraceTitle, type TraceStatus } from '../Trace/Trace';
import { StatusCollapsible, StepRow } from '../ChainOfThought/ChainOfThought';

/** The agent's todo list: `QueueSection`s in a Trace. */
export function Queue({ className, ...props }: { children?: ReactNode; className?: string }) {
  return <Trace {...props} className={className} />;
}

export interface QueueSectionProps {
  /** Figma "Type": "N to do" or "N completed". */
  type: 'todo' | 'completed';
  /** Number in the title. Defaults to the number of children. */
  count?: number;
  /** Figma "Expanded". */
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** `QueueItem`s. */
  children?: ReactNode;
}

export function QueueSection({ type, count, children, ...props }: QueueSectionProps) {
  const t = useMessages();
  const n = count ?? Children.count(children);
  return (
    <StatusCollapsible
      {...props}
      icon={type === 'todo' ? <ListDashes /> : <ListChecks />}
      title={t(type === 'todo' ? 'queue.todo' : 'queue.completed', { count: n })}
    >
      <Trace>{children}</Trace>
    </StatusCollapsible>
  );
}

export type QueueItemStatus = 'pending' | 'running' | 'complete';

export interface QueueItemProps {
  /** Figma "Todos": circle pending, record in progress (shimmers), check-circle done. */
  status?: QueueItemStatus;
  /** Optional description; the todo then opens to show it. */
  description?: ReactNode;
  children: ReactNode;
}

const icons = { pending: <Circle />, running: <Record />, complete: <CheckCircle /> };

export function QueueItem({ status = 'pending', description, children }: QueueItemProps) {
  const lineStatus: TraceStatus | undefined = status === 'running' ? 'running' : undefined;
  return (
    <StepRow
      line={
        <TraceLine status={lineStatus}>
          {/* A status change (pending → running → done) pops the new icon in. */}
          <TraceIcon>
            <span key={status} className="inline-flex enter-pop">
              {icons[status]}
            </span>
          </TraceIcon>
          <TraceTitle>{children}</TraceTitle>
        </TraceLine>
      }
    >
      {description}
    </StepRow>
  );
}
