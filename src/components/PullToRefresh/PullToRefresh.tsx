import {
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type TouchEvent,
  type WheelEvent,
} from 'react';
import { ArrowDown } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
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

// Rubber band: the further you pull, the harder it gets; never past `max`.
const band = (d: number, max: number) => max * (1 - 1 / ((d * 1.2) / max + 1));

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
  const start = useRef<number | null>(null);
  const travel = useRef(0);
  const wheelIdle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const max = threshold * 1.6;
  const state: PullToRefreshState = refreshing ? 'refreshing' : pull >= threshold ? 'ready' : 'pulling';

  const begin = (y: number, el: HTMLElement) => {
    if (refreshing || el.scrollTop > 0) return false;
    start.current = y;
    setDragging(true);
    return true;
  };
  const move = (y: number) => {
    if (start.current === null) return;
    const dy = y - start.current;
    setPull(dy > 0 ? band(dy, max) : 0);
  };
  const release = async (current = pull) => {
    start.current = null;
    travel.current = 0;
    setDragging(false);
    if (current < threshold) return setPull(0);
    setRefreshing(true);
    setPull(threshold);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
      setPull(0);
    }
  };

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    begin(e.touches[0].clientY, e.currentTarget);
  };
  const onTouchMove = (e: TouchEvent<HTMLDivElement>) => move(e.touches[0].clientY);
  const onTouchEnd = () => {
    if (start.current !== null) release();
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!desktop || e.pointerType !== 'mouse' || e.button !== 0) return;
    begin(e.clientY, e.currentTarget);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || start.current === null) return;
    // Capture only once it is clearly a drag, so plain clicks on the rows still land.
    if (e.clientY - start.current > 4 && !e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.setPointerCapture(e.pointerId);
    move(e.clientY);
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && start.current !== null) release();
  };

  // Trackpad: a downward swipe at the top scrolls "up" past zero. Collect it as pull and release once the swipe stops.
  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (!desktop || refreshing || e.ctrlKey || e.currentTarget.scrollTop > 0) return;
    if (e.deltaY >= 0 && travel.current === 0) return;
    travel.current = Math.max(0, travel.current - e.deltaY);
    const next = band(travel.current, max);
    setDragging(true);
    setPull(next);
    clearTimeout(wheelIdle.current);
    wheelIdle.current = setTimeout(() => release(next), 140);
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
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      data-state={offset > 0 ? state : undefined}
      className={`relative overflow-y-auto overscroll-y-contain ${dragging ? 'select-none' : ''} ${className}`}
    >
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center ${settling ? 'transition-[translate,opacity,scale] duration-(--duration-medium) ease-(--ease-enter) motion-reduce:transition-opacity' : ''}`}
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
