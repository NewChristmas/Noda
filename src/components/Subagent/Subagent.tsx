import type { ReactNode } from 'react';
import { CheckCircle, CircleNotch, XCircle } from 'lucevias';
import { Badge } from '../Badge/Badge';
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

export interface SubagentProps {
  /** Figma "Status". Pick the title to match: "Ran / Running / Failed to run the research agent". */
  status?: Extract<TraceStatus, 'complete' | 'running' | 'error'>;
  /** Figma "Expanded". Controlled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  /** Figma "Duration", for example "48s". */
  duration?: ReactNode;
  /** Model badge. */
  model?: string;
  /** Tool badges, in the code font. */
  tools?: string[];
  /** Figma "Task". */
  task?: ReactNode;
  /** The subagent's tool calls: `TraceLine`s (or `TraceCollapsible`s). */
  children?: ReactNode;
  /** Figma "Result": what the subagent found. */
  result?: ReactNode;
  className?: string;
}

const icons = {
  complete: <CheckCircle />,
  running: <CircleNotch className="animate-spin motion-reduce:animate-none" />,
  error: <XCircle />,
};

/** Work handed to a subagent: a Trace line that opens to the task, model and tools, its tool calls and its result. */
export function Subagent({
  status = 'complete',
  open,
  defaultOpen,
  onOpenChange,
  title,
  duration,
  model,
  tools,
  task,
  children,
  result,
  className,
}: SubagentProps) {
  return (
    <Trace className={className}>
      <TraceCollapsible open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <TraceCollapsibleTrigger>
          <TraceLine status={status}>
            <TraceIcon>{icons[status]}</TraceIcon>
            <TraceTitle>{title}</TraceTitle>
            {duration && <TraceDescription>{duration}</TraceDescription>}
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="flex flex-col gap-12">
          {(model || !!tools?.length) && (
            <div className="flex flex-wrap gap-8">
              {model && <Badge size="sm">{model}</Badge>}
              {tools?.map((t) => (
                <Badge key={t} size="sm" variant="outline" className="font-code">
                  {t}
                </Badge>
              ))}
            </div>
          )}
          {task && <p className="m-0">{task}</p>}
          {children && <Trace>{children}</Trace>}
          {result && <p className="m-0">{result}</p>}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
