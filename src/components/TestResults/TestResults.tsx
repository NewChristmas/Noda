import type { ReactNode } from 'react';
import { Check, CircleDashed, FileCode, Flask, X } from 'lucevias';
import { TerminalOutput } from '../Terminal/Terminal';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
  type TraceStatus,
} from '../Trace/Trace';

interface OpenProps {
  /** Figma "Expanded". Controlled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface TestResultsProps extends OpenProps {
  /** Figma "Status": `running` is a plain line while the tests run, `error` when a test failed. */
  status?: Extract<TraceStatus, 'complete' | 'running' | 'error'>;
  /** Figma "Summary": "Ran 8 tests, 2 failed, 1 skipped" or "Running pnpm test". */
  summary: ReactNode;
  /** `TestSuite`s. */
  children?: ReactNode;
  className?: string;
}

/** The run of an agent's tests: a Trace line that opens to the suites. */
export function TestResults({ status = 'complete', summary, children, className, ...open }: TestResultsProps) {
  const line = (
    <TraceLine status={status}>
      <TraceIcon>
        <Flask />
      </TraceIcon>
      <TraceTitle>{summary}</TraceTitle>
    </TraceLine>
  );
  return (
    <Trace className={className}>
      {status === 'running' ? (
        line
      ) : (
        <TraceCollapsible {...open}>
          <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <Trace>{children}</Trace>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      )}
    </Trace>
  );
}

export interface TestSuiteProps extends OpenProps {
  /** Figma "Status": `error` when the suite has a failure. */
  status?: 'complete' | 'error';
  /** Figma "Title": "user-api.test.ts, 3 tests, 1 failed". */
  name: ReactNode;
  /** `Test`s. */
  children?: ReactNode;
}

/** A test file. Open it when it has a failure. */
export function TestSuite({ status = 'complete', name, children, ...open }: TestSuiteProps) {
  return (
    <TraceCollapsible {...open}>
      <TraceCollapsibleTrigger>
        <TraceLine status={status}>
          <TraceIcon>
            <FileCode />
          </TraceIcon>
          <TraceTitle>{name}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <Trace>{children}</Trace>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

export interface TestProps extends OpenProps {
  /** Figma "Status". */
  status?: 'passed' | 'skipped' | 'failed';
  /** Figma "Title". For a skipped test start with "Skipped". */
  name: ReactNode;
  /** Figma "Error": the failure output of a failed test. Makes the line collapsible. */
  error?: string;
}

const icons = { passed: <Check />, skipped: <CircleDashed />, failed: <X /> };

/** One test. A failed test with an `error` opens to its output. */
export function Test({ status = 'passed', name, error, ...open }: TestProps) {
  const line = (
    <TraceLine status={status === 'failed' ? 'error' : 'complete'}>
      <TraceIcon>{icons[status]}</TraceIcon>
      <TraceTitle>{name}</TraceTitle>
    </TraceLine>
  );
  if (status !== 'failed' || !error) return line;
  return (
    <TraceCollapsible {...open}>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <TerminalOutput code={error} />
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}
