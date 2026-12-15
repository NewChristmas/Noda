import { useRef, useState, type HTMLAttributes, type ReactNode, type TouchEvent } from 'react';
import { ArrowDown } from 'lucevias';
import { Spinner } from '../Spinner/Spinner';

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
    <div aria-hidden className={`relative flex size-40 items-center justify-center rounded-full bg-primary shadow-2 ${className}`}>
      {state === 'refreshing' ? (
        <Spinner size="md" color="accent" aria-label="" />
      ) : (
        <>
          <svg viewBox="0 0 40 40" className="absolute inset-0 size-40 -rotate-90">
            <circle cx={20} cy={20} r={R} fill="none" strokeWidth={2} className="stroke-(--border-color-primary)" />
            <circle cx={20} cy={20} r={R} fill="none" strokeWidth={2} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - p)} className="stroke-(--color-icon-primary)" />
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
  onRefresh: () => Promise<unknown> | void;
  /** Pull distance that arms the refresh, px. Figma: 64. */
  threshold?: number;
  children?: ReactNode;
}

/**
 * The scroll container itself: pull down at the top to refresh. Touch only, like native apps;
 * on desktop give people a Refresh button instead. `overscroll-behavior-y: contain` keeps the browser's own pull out.
 */
export function PullToRefresh({ onRefresh, threshold = 64, className = '', children, ...props }: PullToRefreshProps) {
  const start = useRef<number | null>(null);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const state: PullToRefreshState = refreshing ? 'refreshing' : pull >= threshold ? 'ready' : 'pulling';

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (!refreshing && e.currentTarget.scrollTop <= 0) { start.current = e.touches[0].clientY; setDragging(true); }
  };
  const onTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (start.current === null) return;
    const dy = e.touches[0].clientY - start.current;
    // Half the finger distance, so the indicator lags like a rubber band; never past 1.5 × threshold.
    setPull(dy > 0 ? Math.min(dy / 2, threshold * 1.5) : 0);
  };
  const onTouchEnd = async () => {
    if (start.current === null) return;
    start.current = null;
    setDragging(false);
    if (pull < threshold) return setPull(0);
    setRefreshing(true);
    setPull(threshold);
    try { await onRefresh(); } finally { setRefreshing(false); setPull(0); }
  };

  const offset = refreshing ? threshold : pull;
  const settling = !dragging; // follow the finger 1:1, animate only after release
  return (
    <div
      {...props}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
      className={`relative overflow-y-auto overscroll-y-contain ${className}`}
    >
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center ${settling ? 'transition-[translate,opacity] duration-(--duration-medium) ease-standard motion-reduce:transition-opacity' : ''}`}
        style={{ translate: `0 ${offset - 48}px`, opacity: offset > 0 ? 1 : 0 }}
      >
        <PullToRefreshIndicator state={state} progress={pull / threshold} />
      </div>
      <span role="status" className="sr-only">{refreshing ? 'Updating' : ''}</span>
      <div
        className={settling ? 'transition-[translate] duration-(--duration-medium) ease-standard motion-reduce:transition-none' : ''}
        style={{ translate: `0 ${offset}px` }}
      >
        {children}
      </div>
    </div>
  );
}
