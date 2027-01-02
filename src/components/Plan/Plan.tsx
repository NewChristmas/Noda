import { Children, isValidElement, type ReactNode } from 'react';
import { CheckCircle, Circle, MapTrifold, Record, WarningCircle } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { Trace, TraceIcon, TraceLine, TraceTitle, type TraceStatus } from '../Trace/Trace';
import { StatusCollapsible } from '../ChainOfThought/ChainOfThought';

export interface PlanProps {
  /** Figma "Status": `running` shimmers the title; done is the default. */
  status?: Extract<TraceStatus, 'running' | 'complete'>;
  /** Figma "Plan title": the goal, "Plan: migrate to Base UI". */
  title: ReactNode;
  /** Replaces the "N of M done" count taken from the `PlanStep`s. */
  description?: ReactNode;
  /** Figma "Details": text above the steps. */
  details?: ReactNode;
  /** Figma "Expanded", controlled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** `PlanStep`s. */
  children?: ReactNode;
  className?: string;
}

/** The steps an agent decides on before it starts: a Trace Collapsible with a "N of M done" count. */
export function Plan({ description, details, children, ...props }: PlanProps) {
  const t = useMessages();
  const steps = Children.toArray(children).filter(isValidElement) as { props: PlanStepProps }[];
  const done = steps.filter((s) => (s.props.status ?? 'complete') === 'complete').length;
  return (
    <StatusCollapsible
      {...props}
      icon={<MapTrifold />}
      description={description ?? (steps.length ? t('plan.progress', { done, total: steps.length }) : undefined)}
      contentClassName="flex flex-col gap-12"
    >
      {details != null && <p className="m-0">{details}</p>}
      <Trace>{children}</Trace>
    </StatusCollapsible>
  );
}

export interface PlanStepProps {
  /** Figma "Steps": `complete` (check-circle), `running` (record), `pending` (circle, 60%), `error` (warning-circle). Default `complete`. */
  status?: TraceStatus;
  children: ReactNode;
}

const icons = { complete: <CheckCircle />, running: <Record />, pending: <Circle />, error: <WarningCircle /> };

export function PlanStep({ status = 'complete', children }: PlanStepProps) {
  return (
    <TraceLine status={status}>
      <TraceIcon>{icons[status]}</TraceIcon>
      <TraceTitle>{children}</TraceTitle>
    </TraceLine>
  );
}
