import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { CaretDown, CheckCircle, CircleNotch, Hand, Pause, Play, Stop, WarningCircle } from 'lucevias';
import { cx } from '../../utils/cx';
import type { AgentCardStatus } from '../AgentCard/AgentCard';
import { Button } from '../Button/Button';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { ProgressCircle } from '../Progress/Progress';
import { useMorph } from './useMorph';
import '../TextShimmer/TextShimmer.css';

/** `waiting`: a person has to answer before the work goes on. */
export type LiveStatusStatus = Exclude<AgentCardStatus, 'idle'>;
export type LiveStatusPlacement = 'top' | 'bottom';
export type LiveStatusAlign = 'start' | 'center' | 'end';

export interface LiveStatusStep {
  id: string;
  /** What happens, in a few words: “Comparing prices”. */
  label: string;
  /** The tool or the kind of work, 20 px: a globe for the web. Without it a running step shows a spinner. */
  icon?: ReactNode;
  /** How long it took: “12s”. */
  duration?: ReactNode;
  /** 0–100. Draws a ring around the icon while the step runs. */
  progress?: number;
  /** The step did not work out, and the work went on without it. */
  isFailed?: boolean;
}

export interface LiveStatusProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Who or what is at work: “Researcher”. The title of the open panel, and the name for screen readers. */
  name: string;
  /** The steps so far, oldest first. The last one is what happens now: the closed pill shows it. */
  steps: LiveStatusStep[];
  status?: LiveStatusStatus;
  /** Time spent so far, for example “1:24”. The app formats it. */
  duration?: ReactNode;
  /** What is asked from the person. Seen in the closed pill too. */
  request?: ReactNode;
  /** `Button size="sm"`s: the answers to `request`, or “Try again” after an error. Seen in the closed pill too. */
  actions?: ReactNode;
  /** Adds Pause and Resume to the panel. The app pauses the work and sets `status`. */
  onPauseChange?: (isPaused: boolean) => void;
  /** Adds Stop to the panel. */
  onStop?: () => void;
  /** How many of the last steps the panel shows. The rest is a count. */
  maxSteps?: number;
  /** The side of the screen it stays at: the pill opens away from it. */
  placement?: LiveStatusPlacement;
  align?: LiveStatusAlign;
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const marks: Record<LiveStatusStatus, { icon: ReactNode; tint: string }> = {
  running: {
    icon: <CircleNotch className="animate-spin motion-reduce:animate-none" />,
    tint: 'text-icon-accent',
  },
  waiting: { icon: <Hand />, tint: 'text-status-warning' },
  paused: { icon: <Pause />, tint: 'text-icon-secondary' },
  complete: { icon: <CheckCircle />, tint: 'text-status-success' },
  error: { icon: <WarningCircle />, tint: 'text-status-danger' },
};

const aligns: Record<LiveStatusAlign, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
};

/** A pill that says what happens right now. It takes the shape of every step, and opens to the last steps, pause and stop. */
export function LiveStatus({
  name,
  steps,
  status = 'running',
  duration,
  request,
  actions,
  onPauseChange,
  onStop,
  maxSteps = 4,
  placement = 'top',
  align = 'center',
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  ...props
}: LiveStatusProps) {
  const t = useMessages();
  const percent = new Intl.NumberFormat(useAppLocale(), { style: 'percent', maximumFractionDigits: 0 });
  const panelId = useId();
  const surfaceRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const focused = useRef<Element>(null);
  const [ownOpen, setOwnOpen] = useState(defaultOpen);

  const current = steps.at(-1);
  const isFinished = status === 'complete' || status === 'error';
  const canPause = onPauseChange !== undefined && (status === 'running' || status === 'paused');
  const canStop = onStop !== undefined && !isFinished;
  const canOpen = steps.length > 1 || canPause || canStop;
  const isOpen = canOpen && (open ?? ownOpen);
  const shown = steps.slice(-Math.max(1, maxSteps));
  const earlier = steps.length - shown.length;
  const statusWord = t(`agentCard.${status}`);

  useMorph(surfaceRef, contentRef);

  // A pressed Stop or answer goes away with the focus on it. The pill keeps the focus, or the keyboard is back at the top of the page.
  useLayoutEffect(() => {
    if (!focused.current || focused.current.isConnected) return;
    focused.current = null;
    triggerRef.current?.focus({ preventScroll: true });
  });

  if (!current) return null;

  const setOpen = (next: boolean) => {
    setOwnOpen(next);
    onOpenChange?.(next);
  };
  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !isOpen) return;
    // A dialog around it stays open.
    event.stopPropagation();
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };

  const mark = (step: LiveStatusStep) => {
    const { icon, tint } = marks[status];
    const hasRing = status === 'running' && step.progress !== undefined;
    return (
      <span
        // A new status brings its icon in, and so does a new step.
        key={`${step.id} ${status}`}
        aria-hidden
        className={cx(
          'flex size-24 shrink-0 items-center justify-center enter-pop',
          // The ring brings its own sizes.
          !hasRing && '[&_svg]:size-20',
          tint,
        )}
      >
        {hasRing ? (
          <ProgressCircle size="sm" label={step.label} value={step.progress} icon={step.icon} />
        ) : (
          (status === 'running' && step.icon) || icon
        )}
      </span>
    );
  };
  const time = (value: ReactNode) =>
    value != null && (
      <span className="shrink-0 text-p3 leading-[1lh] text-secondary tabular-nums">
        <span className="sr-only">, {t('agentCard.duration')}: </span>
        {value}
      </span>
    );
  const words = (step: LiveStatusStep) => (
    <>
      {status === 'running' ? (
        <span data-animated="true" className="noda-text-shimmer">
          {step.label}
        </span>
      ) : (
        step.label
      )}
      <span className="sr-only">
        , {statusWord}
        {status === 'running' && step.progress !== undefined && `, ${percent.format(step.progress / 100)}`}
      </span>
    </>
  );

  const header = (
    <>
      {!isOpen && mark(current)}
      <span
        key={isOpen ? 'open' : current.id}
        className={cx('min-w-0 flex-1 truncate text-start enter-rise', isOpen && 'ps-4 font-medium')}
      >
        {isOpen ? (
          name
        ) : (
          <>
            <span className="sr-only">{name}: </span>
            {words(current)}
          </>
        )}
      </span>
      {time(duration)}
      {canOpen && (
        <CaretDown
          aria-hidden
          className={cx(
            'size-16 shrink-0 text-icon-secondary transition-[rotate] duration-(--duration-medium) ease-standard motion-reduce:transition-none',
            isOpen !== (placement === 'bottom') && 'rotate-180',
          )}
        />
      )}
    </>
  );
  const row = 'flex min-h-44 w-full min-w-0 items-center gap-8 ps-12 pe-16 py-8';

  return (
    // As high as the closed pill: the panel covers the page and doesn't push it.
    <div
      {...props}
      className={cx(
        'pointer-events-none flex h-[max(44px,calc(1lh+16px))] w-full text-p2',
        placement === 'top' ? 'items-start' : 'items-end',
        aligns[align],
        className,
      )}
    >
      <div
        ref={surfaceRef}
        role="group"
        aria-label={name}
        data-status={status}
        onKeyDown={closeOnEscape}
        onFocus={(event) => {
          focused.current = event.target;
        }}
        onBlur={() => {
          focused.current = null;
        }}
        className="pointer-events-auto relative z-1 flex max-w-[min(100%,360px)] min-w-0 shrink-0 justify-center overflow-hidden rounded-(--shape-popover-body) bg-overlay text-primary shadow-3 enter-pop"
      >
        <span role="status" className="sr-only">
          {name}: {statusWord}
        </span>
        <div ref={contentRef} className={cx('flex max-w-full min-w-0 shrink-0 flex-col', isOpen && 'w-360')}>
          {canOpen ? (
            <AriaButton
              ref={triggerRef}
              aria-expanded={isOpen}
              aria-controls={isOpen ? panelId : undefined}
              onPress={() => setOpen(!isOpen)}
              className={cx(
                row,
                'cursor-default rounded-(--shape-popover-body) outline-none transition-colors duration-(--duration-fast) ease-standard data-focus-visible:focus-ring-inset data-hovered:state-hover data-pressed:state-pressed motion-reduce:transition-none',
              )}
            >
              {header}
            </AriaButton>
          ) : (
            <div className={row}>{header}</div>
          )}
          {isOpen && (
            <div id={panelId} className="flex flex-col gap-8 ps-12 pe-16 pb-12 enter-rise">
              {earlier > 0 && (
                <p className="m-0 ps-32 text-p3 text-secondary">{t('liveStatus.earlier', { count: earlier })}</p>
              )}
              <ol aria-label={t('agentCard.steps')} className="m-0 flex list-none flex-col gap-8 p-0">
                {shown.map((step) => (
                  <li
                    key={step.id}
                    className={cx('flex items-start gap-8 enter-rise', step !== current && 'text-secondary')}
                  >
                    {step === current ? (
                      mark(step)
                    ) : (
                      <span
                        aria-hidden
                        className={cx(
                          'flex size-24 shrink-0 items-center justify-center [&_svg]:size-20',
                          step.isFailed ? 'text-status-danger' : 'text-icon-secondary',
                        )}
                      >
                        {step.isFailed ? <WarningCircle /> : (step.icon ?? <CheckCircle />)}
                      </span>
                    )}
                    <span className="min-w-0 flex-1 py-2 wrap-break-word">
                      {step === current ? (
                        words(step)
                      ) : (
                        <>
                          {step.label}
                          <span className="sr-only">
                            , {t(step.isFailed ? 'agentCard.stepError' : 'agentCard.stepComplete')}
                          </span>
                        </>
                      )}
                    </span>
                    <span className="flex py-2">{time(step.duration)}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {(request || actions) && (
            <div className="flex flex-col gap-12 ps-44 pe-16 pb-12 enter-rise">
              {request && <div className="wrap-break-word">{request}</div>}
              {actions && <div className="flex flex-wrap gap-8">{actions}</div>}
            </div>
          )}
          {isOpen && (canPause || canStop) && (
            <div className="flex flex-wrap gap-8 px-12 pb-12 enter-rise">
              {canPause && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="grow"
                  onPress={() => onPauseChange(status === 'running')}
                >
                  {status === 'running' ? <Pause /> : <Play />}
                  {t(status === 'running' ? 'common.pause' : 'liveStatus.resume')}
                </Button>
              )}
              {canStop && (
                <Button size="sm" variant="danger-soft" className="grow" onPress={onStop}>
                  <Stop />
                  {t('liveStatus.stop')}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
