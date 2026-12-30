import type { ReactNode } from 'react';
import { Terminal as TerminalGlyph } from 'lucevias';
import { CodeBlock } from '../CodeBlock/CodeBlock';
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

/** Code Block as command or error output, small: no header or copy button, no line numbers, 12 px text, padding 12, wraps, 256 px max height. */
export function TerminalOutput({ code, className = '' }: { code: string; className?: string }) {
  return (
    <CodeBlock
      code={code}
      header={false}
      copyButton={false}
      className={`${className} [&_code]:w-full [&_code>span]:whitespace-pre-wrap [&_code>span]:wrap-break-word [&_pre]:max-h-256 [&_pre]:overflow-y-auto [&_pre]:p-12 [&_pre]:scrollbar-inset-12 [&_pre]:text-[12px]/20px`}
    />
  );
}

export interface TerminalProps {
  /** Figma "Status": `running` while the command runs (output streams in), `error` on a non-zero exit code. */
  status?: Extract<TraceStatus, 'complete' | 'running' | 'error'>;
  /** Figma "Expanded". Controlled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Figma "Title": "Ran pnpm build", "Running pnpm build", "pnpm lint exited with code 1". */
  title: ReactNode;
  /** Figma "Icon". Defaults to the terminal glyph. */
  icon?: ReactNode;
  /** Figma "Description": for example the duration. */
  description?: ReactNode;
  /** Figma "Output": the command output, shown in a Code Block. */
  output?: string;
  className?: string;
}

/** A shell command the agent runs, as a Trace line that opens to its output. */
export function Terminal({
  status = 'complete',
  open,
  defaultOpen,
  onOpenChange,
  title,
  icon,
  description,
  output = '',
  className,
}: TerminalProps) {
  const line = (
    <TraceLine status={status}>
      <TraceIcon>{icon ?? <TerminalGlyph />}</TraceIcon>
      <TraceTitle>{title}</TraceTitle>
      {description && <TraceDescription>{description}</TraceDescription>}
    </TraceLine>
  );
  // A command with no output yet is a plain line, no caret.
  if (!output) return <Trace className={className}>{line}</Trace>;
  return (
    <Trace className={className}>
      <TraceCollapsible open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <TerminalOutput code={output} />
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
