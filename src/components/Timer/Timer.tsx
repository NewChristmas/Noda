import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowCounterClockwise, Pause, Play } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { IconButton } from '../IconButton/IconButton';
import { RollingText } from '../NumberValue/RollingText';

export type TimerSize = 'md' | 'lg' | 'xl';

export interface TimerProps {
  /** Countdown length in seconds. */
  duration: number;
  /** Starts counting on mount. Default false. */
  autoStart?: boolean;
  /** Called once when the countdown reaches zero. */
  onComplete?: () => void;
  /** Hides the play/pause and reset buttons; drive the timer with `running` instead. */
  hideControls?: boolean;
  /** Controlled running state. */
  running?: boolean;
  onRunningChange?: (running: boolean) => void;
  size?: TimerSize;
  /** Accessible name of the timer, for example "Code expires in". */
  'aria-label'?: string;
  className?: string;
}

const sizes: Record<TimerSize, string> = {
  md: 'font-heading text-h3',
  lg: 'font-heading text-h1',
  xl: 'font-heading text-[96px] leading-[1.1]',
};

/** "m:ss", or "h:mm:ss" from one hour. */
export function formatClock(total: number) {
  const s = Math.max(0, Math.ceil(total));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/**
 * A countdown with rolling digits and play/pause and reset buttons. Time is measured from timestamps, so a busy
 * tab or a throttled interval never makes it drift. The rolling digits are hidden from screen readers; the timer
 * role reads the remaining time on request, without announcing every second.
 */
export function Timer({
  duration,
  autoStart = false,
  onComplete,
  hideControls,
  running: runningProp,
  onRunningChange,
  size = 'lg',
  'aria-label': labelProp,
  className,
}: TimerProps) {
  const t = useMessages();
  const label = labelProp ?? t('timer.label');
  const [runningState, setRunningState] = useState(autoStart);
  const running = runningProp ?? runningState;
  const [left, setLeft] = useState(duration);
  const endAt = useRef<number | null>(null);
  const leftRef = useRef(duration);
  const done = useRef(onComplete);
  done.current = onComplete;

  const setRunning = useCallback(
    (r: boolean) => {
      if (runningProp === undefined) setRunningState(r);
      onRunningChange?.(r);
    },
    [runningProp, onRunningChange],
  );

  useEffect(() => {
    if (!running) {
      endAt.current = null;
      return;
    }
    if (leftRef.current <= 0) leftRef.current = duration;
    endAt.current = performance.now() + leftRef.current * 1000;
    const id = window.setInterval(() => {
      const rest = Math.max(0, ((endAt.current ?? 0) - performance.now()) / 1000);
      leftRef.current = rest;
      setLeft(rest);
      if (rest <= 0) {
        window.clearInterval(id);
        setRunning(false);
        done.current?.();
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [running, duration, setRunning]);

  const reset = () => {
    leftRef.current = duration;
    setLeft(duration);
    setRunning(false);
  };

  const text = formatClock(left);
  return (
    <div className={`inline-flex flex-col items-center gap-16 ${className ?? ''}`}>
      <div role="timer" aria-label={label} className={`tabular-nums text-primary ${sizes[size]}`}>
        <span className="sr-only">{text}</span>
        <RollingText text={text} />
      </div>
      {!hideControls && (
        <div className="flex items-center gap-8">
          <IconButton
            size="sm"
            variant="primary"
            aria-label={t(running ? 'common.pause' : left <= 0 ? 'timer.restart' : 'timer.start')}
            icon={running ? <Pause /> : <Play />}
            onPress={() => setRunning(!running)}
          />
          <IconButton
            size="sm"
            variant="secondary"
            aria-label={t('timer.reset')}
            icon={<ArrowCounterClockwise />}
            isDisabled={left === duration && !running}
            onPress={reset}
          />
        </div>
      )}
    </div>
  );
}
