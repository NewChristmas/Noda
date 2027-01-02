import { useMessages } from '../LocaleProvider/useMessages';
import { useEffect, useRef, useState } from 'react';
import { Check, Upload } from 'lucevias';

export interface HoldButtonProps {
  /** Resting label, for example "Hold to send payment". */
  label?: string;
  /** Label announced and shown (as aria-label) once done. */
  doneLabel?: string;
  /** Hold time in ms (designbookmark: 1200). Reduced motion does not shorten it: it is a safety delay. */
  holdDuration?: number;
  /** How long the done state stays before the button resets (ms). */
  doneDuration?: number;
  /** Called once when the hold reaches 100%. */
  onComplete?: () => void;
  isDisabled?: boolean;
  className?: string;
}

// Spring helpers: same model and values as the designbookmark Hold Button (stiffness, damping).
type Spring = { x: number; v: number; t: number; k: number; c: number };
const spring = (x: number, k: number, c: number): Spring => ({ x, v: 0, t: x, k, c });
const step = (s: Spring, dt: number, reduce: boolean) => {
  const c = reduce ? 2 * Math.sqrt(s.k) : s.c; // reduced motion: critically damped, no overshoot
  s.v += (-s.k * (s.x - s.t) - c * s.v) * dt;
  s.x += s.v * dt;
};
const FULL = 220;
const DOT = 56;

/** Press and hold to confirm. The fill sweeps in linearly; early release springs back and shakes; completion morphs the pill into a check. */
export function HoldButton({
  label: labelProp,
  doneLabel: doneLabelProp,
  holdDuration = 1200,
  doneDuration = 1700,
  onComplete,
  isDisabled,
  className,
}: HoldButtonProps) {
  const t = useMessages();
  const label = labelProp ?? t('holdButton.label');
  const doneLabel = doneLabelProp ?? t('holdButton.done');
  const btn = useRef<HTMLButtonElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const top = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);
  const [percent, setPercent] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const sim = useRef({
    p: spring(0, 260, 14), // fill progress 0..1
    w: spring(FULL, 320, 20), // pill width
    sc: spring(1, 520, 20), // press squash
    shake: spring(0, 700, 9), // "no" wobble
    holding: false,
    done: false,
    raf: 0,
    last: 0,
    reset: undefined as ReturnType<typeof setTimeout> | undefined,
  }).current;

  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const frame = (now: number) => {
    const dt = Math.min((now - sim.last) / 1000, 1 / 30);
    sim.last = now;
    const r = reduce();
    if (sim.holding) {
      // linear while held: it is a progress bar, the spring takes over on release
      sim.p.x = Math.min(1, sim.p.x + dt / (holdDuration / 1000));
      sim.p.v = 0;
      sim.p.t = sim.p.x;
      if (sim.p.x >= 1) complete();
    }
    for (let i = 0; i < 4; i++) {
      if (!sim.holding) step(sim.p, dt / 4, r);
      step(sim.w, dt / 4, r);
      step(sim.sc, dt / 4, r);
      step(sim.shake, dt / 4, r);
    }
    const w = sim.w.x;
    const fw = Math.max(0, sim.p.x) * w;
    if (btn.current) {
      btn.current.style.width = `${w}px`;
      btn.current.style.transform = `translateX(${r ? 0 : sim.shake.x}px) scale(${sim.sc.x})`;
    }
    if (fill.current) fill.current.style.width = `${fw}px`;
    // the inverted label only shows where the fill is
    if (top.current) top.current.style.clipPath = `inset(0 ${Math.max(0, w - fw)}px 0 0)`;
    const pct = Math.round(Math.max(0, Math.min(1, sim.p.x)) * 10) * 10;
    setPercent((prev) => (prev === pct ? prev : pct));
    const settled = [sim.p, sim.w, sim.sc, sim.shake].every((s) => Math.abs(s.x - s.t) < 0.001 && Math.abs(s.v) < 0.01);
    sim.raf = settled && !sim.holding ? 0 : requestAnimationFrame(frame);
  };
  const run = () => {
    if (sim.raf) return;
    sim.last = performance.now();
    sim.raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (isDisabled || sim.done || sim.holding) return;
    sim.holding = true;
    sim.sc.t = 0.96;
    run();
  };
  const stop = () => {
    if (!sim.holding) return;
    sim.holding = false;
    sim.sc.t = 1;
    if (sim.p.x < 1) {
      sim.p.t = 0; // spring back, overshooting a hair below zero
      sim.shake.v += 260 * Math.min(1, sim.p.x * 2 + 0.3);
    }
    run();
  };
  function complete() {
    sim.holding = false;
    sim.done = true;
    setDone(true);
    sim.w.t = DOT;
    sim.sc.t = 1;
    sim.sc.v += 2.5;
    onCompleteRef.current?.();
    sim.reset = setTimeout(() => {
      sim.done = false;
      setDone(false);
      sim.w.t = FULL;
      sim.p.x = sim.p.v = sim.p.t = 0;
      sim.w.k = 320 * 0.8;
      run();
    }, doneDuration);
    run();
  }
  useEffect(
    () => () => {
      cancelAnimationFrame(sim.raf);
      clearTimeout(sim.reset);
    },
    [sim],
  );

  const content = (
    <>
      <Upload aria-hidden className="size-18 flex-none" />
      <span className="truncate">{label}</span>
    </>
  );
  const labelCls =
    'absolute inset-0 flex items-center justify-center gap-8 px-12 transition-[opacity,filter] duration-200 ';

  return (
    <>
      <button
        ref={btn}
        type="button"
        disabled={isDisabled}
        aria-label={done ? doneLabel : label}
        data-done={done || undefined}
        onPointerDown={(e) => {
          start();
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            /* not capturable */
          }
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            if (!e.repeat) start();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === ' ' || e.key === 'Enter') stop();
        }}
        onContextMenu={(e) => e.preventDefault()}
        style={{ width: FULL }}
        className={`relative inline-block h-56 touch-none select-none overflow-hidden rounded-full bg-fill-secondary text-p1 font-medium text-primary shadow-[inset_0_0_0_1px_var(--border-color-secondary)] outline-none will-change-[width,transform] focus-visible:focus-ring enabled:cursor-pointer disabled:opacity-50 data-done:bg-status-success ${className ?? ''}`}
      >
        <span className={`${labelCls}${done ? 'opacity-0 blur-[4px]' : ''}`}>{content}</span>
        <span
          ref={fill}
          aria-hidden
          className={`absolute inset-y-0 left-0 w-0 rounded-[inherit] bg-inverse ${done ? 'opacity-0' : ''}`}
        />
        <span
          ref={top}
          aria-hidden
          style={{ clipPath: 'inset(0 100% 0 0)' }}
          className={`${labelCls}text-inverse ${done ? 'opacity-0 blur-[4px]' : ''}`}
        >
          {content}
        </span>
        <Check
          aria-hidden
          className={`absolute left-1/2 top-1/2 size-24 -translate-x-1/2 -translate-y-1/2 text-on-color transition-opacity ${done ? 'opacity-100 delay-100' : 'opacity-0'}`}
        />
      </button>
      {/* Progress for assistive tech: stepped, not per frame. */}
      <span
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={done ? 100 : percent}
        className="sr-only"
      />
      <span aria-live="polite" className="sr-only">
        {done ? doneLabel : ''}
      </span>
    </>
  );
}
