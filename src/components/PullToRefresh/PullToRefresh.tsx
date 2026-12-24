import { useState, type HTMLAttributes, type ReactNode } from 'react';
import { ArrowDown } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { Spinner } from '../Spinner/Spinner';
import { usePull } from '../../utils/usePull';

export type PullToRefreshState = 'pulling' | 'ready' | 'refreshing';

export interface PullToRefreshIndicatorProps {
  /** Figma "State". */
  state: PullToRefreshState;
  /** 0–1: how far the pull is to the threshold. Drives the ring while `pulling`. */
  progress?: number;
  className?: string;
}

const R = 17; // ring radius inside the 40 px circle, 2 px stroke
const C = 2 * Math.PI * R;

/** Figma Pull to Refresh: 40 px circle with Elevation/Level 2. Decorative; the wrapper announces "Updating". */
export function PullToRefreshIndicator({ state, progress = 0.6, className = '' }: PullToRefreshIndicatorProps) {
  const p = state === 'pulling' ? Math.min(Math.max(progress, 0), 1) : 1;
  return (
    <div
      aria-hidden
      className={`relative flex size-40 items-center justify-center rounded-full bg-overlay shadow-2 ${className}`}
    >
      {state === 'refreshing' ? (
        <Spinner size="md" color="accent" aria-label="" />
      ) : (
        <>
          <svg viewBox="0 0 40 40" className="absolute inset-0 size-40 -rotate-90">
            <circle cx={20} cy={20} r={R} fill="none" strokeWidth={2} className="stroke-(--border-color-primary)" />
            <circle
              cx={20}
              cy={20}
              r={R}
              fill="none"
              strokeWidth={2}
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - p)}
              className="stroke-(--color-icon-primary)"
            />
          </svg>
          <ArrowDown
            className={`size-20 transition-transform duration-(--duration-fast) ease-standard motion-reduce:transition-none ${state === 'ready' ? 'rotate-180 text-icon-primary' : 'text-icon-secondary'}`}
          />
        </>
      )}
    </div>
  );
}

export interface PullToRefreshProps extends HTMLAttributes<HTMLDivElement> {
  /** Called when the pull passes the threshold and is released. The indicator spins until the promise settles. */
  // biome-ignore lint/suspicious/noConfusingVoidType: the callback may return nothing.
  onRefresh: () => Promise<unknown> | void;
  /** Pull distance that arms the refresh, px. Figma: 64. */
  threshold?: number;
  /** Also pull with a mouse drag and a trackpad swipe at the top, not only with touch. */
  desktop?: boolean;
  children?: ReactNode;
}

/**
 * The scroll container itself: pull down at the top to refresh. Works with touch, a mouse drag and a trackpad
 * swipe (turn `desktop` off for touch only). `overscroll-behavior-y: contain` keeps the browser's own pull out.
 */
export function PullToRefresh({
  onRefresh,
  threshold = 64,
  desktop = true,
  className = '',
  children,
  ...props
}: PullToRefreshProps) {
  const t = useMessages();
  const [refreshing, setRefreshing] = useState(false);
  const refresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };
  const {
    pull,
    isDragging: dragging,
    handlers,
  } = usePull({ threshold, desktop, isDisabled: refreshing, onPull: refresh });
  const state: PullToRefreshState = refreshing ? 'refreshing' : pull >= threshold ? 'ready' : 'pulling';

  const offset = refreshing ? threshold : pull;
  const settling = !dragging; // follow the finger 1:1, animate only after release
  return (
    <div
      role={props['aria-label'] ? 'region' : undefined}
      // A scrolling area has to be reachable from the keyboard.
      tabIndex={0}
      {...props}
      {...handlers}
      data-state={offset > 0 ? state : undefined}
      className={`relative overflow-y-auto overscroll-y-contain outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--border-color-focus)] ${dragging ? 'select-none' : ''} ${className}`}
    >
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 z-sticky flex justify-center ${settling ? 'transition-[translate,opacity,scale] duration-(--duration-medium) ease-(--ease-enter) motion-reduce:transition-opacity' : ''}`}
        style={{
          translate: `0 ${offset - 48}px`,
          opacity: offset > 0 ? Math.min(1, offset / (threshold * 0.4)) : 0,
          scale: refreshing ? 1 : String(0.7 + 0.3 * Math.min(pull / threshold, 1)),
        }}
      >
        <PullToRefreshIndicator
          state={state}
          progress={pull / threshold}
          className={state === 'ready' ? 'enter-pop' : ''}
          key={state === 'ready' ? 'ready' : 'other'}
        />
      </div>
      <span role="status" className="sr-only">
        {refreshing ? t('pullToRefresh.updating') : ''}
      </span>
      <div
        className={
          settling
            ? 'transition-[translate] duration-(--duration-slow) ease-(--ease-enter) motion-reduce:transition-none'
            : ''
        }
        style={{ translate: `0 ${offset}px` }}
      >
        {children}
      </div>
    </div>
  );
}
