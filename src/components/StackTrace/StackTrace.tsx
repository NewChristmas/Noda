import type { ReactNode } from 'react';
import { FileCode, Stack, XCircle } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '../Trace/Trace';

export interface StackFrame {
  /** Function name, for example `formatInvoice`. */
  fn?: string;
  file: string;
  line?: number;
  column?: number;
  /** Makes the frame a link in `frames="links"` mode. */
  href?: string;
}

export interface StackTraceProps {
  /** Figma "Frames": the stack frames. Frames from `node_modules` are muted (list) or folded (links). */
  frames: StackFrame[];
  /** Figma "Error", for example `TypeError: Cannot read properties of undefined`. The line title is "Failed: {error}". */
  error: string;
  /** Figma "Frames = list | links". */
  layout?: 'list' | 'links';
  /** Figma "Expanded". Controlled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called when a frame without `href` is pressed in `links` mode. */
  onFrameClick?: (frame: StackFrame) => void;
  className?: string;
}

const frameText = (f: StackFrame) => (f.fn ? `at ${f.fn} (${where(f, true)})` : `at ${where(f, true)}`);
const isFramework = (f: StackFrame) => f.file.includes('node_modules');
const where = (f: StackFrame, withColumn = false) =>
  `${f.file}${f.line != null ? `:${f.line}` : ''}${withColumn && f.line != null && f.column != null ? `:${f.column}` : ''}`;
/** Mono: error and frames are 12 px, 16 px line height. */
const code = 'font-code text-[12px]/16px';

function Frames({ frames, onFrameClick }: { frames: StackFrame[]; onFrameClick?: (f: StackFrame) => void }) {
  const t = useMessages();
  const own = frames.filter((f) => !isFramework(f));
  const framework = frames.filter(isFramework);
  const link = (f: StackFrame, i: number, icon: ReactNode) => {
    const line = (
      <TraceLine>
        <TraceIcon>{icon}</TraceIcon>
        <TraceTitle>{f.fn ? t('stackTrace.in', { function: f.fn, file: where(f) }) : where(f)}</TraceTitle>
      </TraceLine>
    );
    return f.href ? (
      <a key={i} href={f.href}>
        {line}
      </a>
    ) : (
      <button key={i} type="button" onClick={() => onFrameClick?.(f)} className="hit-area text-left">
        {line}
      </button>
    );
  };
  return (
    <Trace>
      {own.map((f, i) => link(f, i, <FileCode />))}
      {framework.length > 0 && (
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon>
                <Stack />
              </TraceIcon>
              <TraceTitle>{t('stackTrace.frameworkCount', { count: framework.length })}</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <ol
              tabIndex={0}
              aria-label={t('stackTrace.frames')}
              className={`m-0 list-none overflow-x-auto rounded-(--shape-stack-trace-frames) bg-fill-secondary p-12 outline-none focus-visible:focus-ring font-code text-[12px]/20px text-secondary`}
            >
              {framework.map((f, i) => (
                <li key={i} className="w-max min-w-full whitespace-pre">
                  {frameText(f)}
                </li>
              ))}
            </ol>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      )}
    </Trace>
  );
}

/** A failed tool call: an error Trace line that opens to the full error and its stack frames. */
export function StackTrace({
  frames,
  error,
  layout = 'list',
  open,
  defaultOpen,
  onOpenChange,
  onFrameClick,
  className,
}: StackTraceProps) {
  const t = useMessages();
  return (
    <Trace className={className}>
      <TraceCollapsible open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <TraceCollapsibleTrigger>
          <TraceLine status="error">
            <TraceIcon>
              <XCircle />
            </TraceIcon>
            <TraceTitle>{t('stackTrace.failed', { error })}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          {layout === 'list' ? (
            <div
              tabIndex={0}
              aria-label={t('stackTrace.label')}
              role="group"
              className={`flex flex-col gap-8 overflow-x-auto rounded-(--shape-stack-trace-frames) bg-fill-secondary p-12 outline-none focus-visible:focus-ring ${code}`}
            >
              <p className="m-0 w-max min-w-full whitespace-pre text-status-danger">{error}</p>
              <ol className="m-0 w-max min-w-full list-none p-0">
                {frames.map((f, i) => (
                  <li key={i} className={`whitespace-pre ${isFramework(f) ? 'text-secondary' : 'text-primary'}`}>
                    {frameText(f)}
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              <p className={`m-0 break-words text-status-danger ${code}`}>{error}</p>
              <Frames frames={frames} onFrameClick={onFrameClick} />
            </div>
          )}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
