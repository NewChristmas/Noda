import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { fitPeaks } from './peaks';

const BAR = 2;
const GAP = 2;
const HEIGHT = 24;

/** One line per bar. The round caps add half a bar at each end, so silence is a dot. */
const barsPath = (peaks: readonly number[], bars: number) =>
  fitPeaks(peaks, bars)
    .map((peak, i) => {
      const length = peak * (HEIGHT - BAR);
      return `M${i * (BAR + GAP) + BAR / 2} ${(HEIGHT - length) / 2}v${length}`;
    })
    .join('');

export interface WaveformProps {
  peaks: readonly number[];
  /** How much is played, as a CSS percentage. */
  played: string;
}

/** The picture of a sound: as many bars as the width has room for. The played part is drawn over it in the accent color. */
export function Waveform({ peaks, played }: WaveformProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [bars, setBars] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setBars(Math.floor((el.clientWidth + GAP) / (BAR + GAP)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  // The progress moves on every frame, the bars stay the same.
  const path = useMemo(() => barsPath(peaks, bars), [peaks, bars]);
  const layer = 'absolute inset-0 size-full fill-none';
  return (
    <div ref={ref} aria-hidden className="relative h-24 w-full overflow-hidden">
      <svg
        className={`${layer} stroke-(--border-color-primary) forced-colors:stroke-[GrayText]`}
        strokeWidth={BAR}
        strokeLinecap="round"
      >
        <path d={path} />
      </svg>
      <svg
        className={`${layer} stroke-(--background-color-accent)`}
        strokeWidth={BAR}
        strokeLinecap="round"
        style={{ clipPath: `inset(0 calc(100% - ${played}) 0 0)` }}
      >
        <path d={path} />
      </svg>
    </div>
  );
}
