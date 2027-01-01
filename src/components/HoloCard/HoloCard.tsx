import { useEffect, useRef, type CSSProperties, type HTMLAttributes, type PointerEvent } from 'react';
import { HoloCardShader } from './HoloCardShader';
import { cx } from '../../utils/cx';

export type HoloCardOrientation = 'portrait' | 'landscape';

export interface HoloCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma "Type" gradient: any CSS `background` (gradient or color) for the face. Defaults to the dark neutral surface. */
  gradient?: string;
  /** Figma "Type" pattern: URL of a tile drawn faintly over the face (use with `HoloCard.Pattern`, which reads it). */
  patternSrc?: string;
  /** Figma "Motion": largest tilt in degrees. */
  maxTilt?: number;
  /** Figma "Motion": scale while the pointer is over the card. */
  hoverScale?: number;
  /** Tilt on touch pointers. Turn off inside scrollers so the tilt does not steal swipes. */
  tiltOnTouch?: boolean;
  /** Figma "Size": 302 × 453 portrait, 453 × 286 landscape (credit). On a narrower screen the card shrinks and keeps its shape. */
  orientation?: HoloCardOrientation;
}

const noMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A collectible-style card: the pointer tilts it and moves a holographic glare. Static under reduced motion. Children are the content. */
export function HoloCard({
  gradient,
  patternSrc,
  maxTilt = 14,
  hoverScale = 1.05,
  tiltOnTouch = false,
  orientation = 'portrait',
  className = '',
  style,
  onPointerMove,
  onPointerLeave,
  children,
  ...props
}: HoloCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  // Tilt is eased in a frame loop toward the pointer, so fast moves right after entering never jump or stutter.
  const tilt = useRef({ rx: 0, ry: 0, s: 1, trx: 0, try: 0, ts: 1, raf: 0, last: 0 });

  const step = (now: number) => {
    const el = ref.current;
    const t = tilt.current;
    t.raf = 0;
    if (!el) return;
    const dt = t.last ? Math.min(now - t.last, 64) / 1000 : 1 / 60;
    t.last = now;
    const k = 1 - Math.exp(-dt * 14);
    t.rx += (t.trx - t.rx) * k;
    t.ry += (t.try - t.ry) * k;
    t.s += (t.ts - t.s) * k;
    const done = Math.abs(t.trx - t.rx) < 0.01 && Math.abs(t.try - t.ry) < 0.01 && Math.abs(t.ts - t.s) < 0.0005;
    if (done) Object.assign(t, { rx: t.trx, ry: t.try, s: t.ts });
    el.style.setProperty('--hc-rx', `${t.rx.toFixed(3)}deg`);
    el.style.setProperty('--hc-ry', `${t.ry.toFixed(3)}deg`);
    el.style.setProperty('--hc-s', t.s.toFixed(4));
    if (!done) t.raf = requestAnimationFrame(step);
    else t.last = 0;
  };
  const run = () => {
    if (!tilt.current.raf) tilt.current.raf = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(tilt.current.raf), []);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    const el = ref.current;
    if (!el || noMotion() || (e.pointerType === 'touch' && !tiltOnTouch)) return;
    // Measure against the untransformed size around the (stable) centre: the tilted box would feed back into the tilt.
    const r = el.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - (r.left + r.width / 2)) / el.offsetWidth + 0.5));
    const y = Math.min(1, Math.max(0, (e.clientY - (r.top + r.height / 2)) / el.offsetHeight + 0.5));
    Object.assign(tilt.current, { trx: (0.5 - y) * 2 * maxTilt, try: (x - 0.5) * 2 * maxTilt, ts: hoverScale });
    el.style.setProperty('--hc-x', `${x * 100}%`);
    el.style.setProperty('--hc-y', `${y * 100}%`);
    el.style.setProperty('--hc-glare', '1');
    run();
  };
  const leave = (e: PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e);
    ref.current?.style.removeProperty('--hc-glare');
    Object.assign(tilt.current, { trx: 0, try: 0, ts: 1 });
    run();
  };
  return (
    <div
      {...props}
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      style={{
        background: gradient,
        ...({ '--hc-pattern': patternSrc ? `url("${patternSrc}")` : 'none' } as CSSProperties),
        ...style,
      }}
      className={cx(
        'relative isolate max-w-full shrink-0 self-start overflow-hidden rounded-(--shape-holo-card-container) bg-(--noda-neutral-900) text-(--noda-neutral-50) shadow-3',
        orientation === 'portrait' ? 'aspect-302/453 w-302' : 'aspect-453/286 w-453',
        // Tilt, lift and glare are decoration: they collapse under reduced motion.
        '[transform:perspective(900px)_rotateX(var(--hc-rx,0deg))_rotateY(var(--hc-ry,0deg))_scale(var(--hc-s,1))] motion-reduce:transform-none',
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Figma "Shine": a soft white glare that follows the pointer. It only lightens, so the card keeps its colours. Decorative. */
function HoloCardShine() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-1 rounded-[inherit] opacity-[calc(var(--hc-glare,0)*0.5)] mix-blend-soft-light transition-opacity duration-(--duration-medium) motion-reduce:hidden"
      style={{
        background:
          'radial-gradient(farthest-corner circle at var(--hc-x,50%) var(--hc-y,50%), rgb(255 255 255 / .9), rgb(255 255 255 / 0) 60%)',
      }}
    />
  );
}

/** Figma "Pattern": the `patternSrc` tile at 6 % opacity. */
function HoloCardPattern() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-[.06]"
      style={{ backgroundImage: 'var(--hc-pattern)', backgroundSize: '48px' }}
    />
  );
}

/** Figma "Inset": a 1 px hairline 8 px from the edge. Its radius is the card radius minus 8 px, so both corners share one centre. */
function HoloCardInset() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-8 z-1 rounded-[max(0px,calc(var(--shape-holo-card-container)-8px))] border border-(--noda-neutral-700)"
    />
  );
}

/** Figma "Shader": a live holographic flow behind the content that bends toward the pointer. Put it first among the children. */
HoloCard.Shader = HoloCardShader;
// Functions with names of their own: next to `HoloCard.Shader`, a function written in place is missing from the published types.
HoloCard.Shine = HoloCardShine;
HoloCard.Pattern = HoloCardPattern;
HoloCard.Inset = HoloCardInset;
