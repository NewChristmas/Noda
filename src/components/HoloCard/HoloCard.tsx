import { useRef, type CSSProperties, type HTMLAttributes, type PointerEvent } from 'react';
import { HoloCardShader } from './HoloCardShader';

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
  /** Figma "Size": 302 × 453 portrait, 453 × 286 landscape (credit). */
  orientation?: HoloCardOrientation;
}

const noMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A collectible-style card: the pointer tilts it and moves a holographic glare. Static under reduced motion. Children are the content. */
export function HoloCard({ gradient, patternSrc, maxTilt = 14, hoverScale = 1.05, tiltOnTouch = false, orientation = 'portrait', className = '', style, onPointerMove, onPointerLeave, children, ...props }: HoloCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    const el = ref.current;
    if (!el || noMotion() || (e.pointerType === 'touch' && !tiltOnTouch)) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--hc-rx', `${(0.5 - y) * 2 * maxTilt}deg`);
    el.style.setProperty('--hc-ry', `${(x - 0.5) * 2 * maxTilt}deg`);
    el.style.setProperty('--hc-s', String(hoverScale));
    el.style.setProperty('--hc-x', `${x * 100}%`);
    el.style.setProperty('--hc-y', `${y * 100}%`);
    el.style.setProperty('--hc-glare', '1');
  };
  const leave = (e: PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e);
    const el = ref.current;
    ['--hc-rx', '--hc-ry', '--hc-s', '--hc-glare'].forEach((k) => el?.style.removeProperty(k));
  };
  return (
    <div
      {...props}
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      style={{ background: gradient, ...({ '--hc-pattern': patternSrc ? `url("${patternSrc}")` : 'none' } as CSSProperties), ...style }}
      className={[
        // clip-path keeps every layer (the WebGL canvas too) inside the rounded corners while the card is tilted.
        'relative isolate shrink-0 overflow-hidden rounded-(--shape-holo-card-container) [clip-path:inset(0_round_var(--shape-holo-card-container))] bg-(--noda-neutral-900) text-(--noda-neutral-50) shadow-3',
        orientation === 'portrait' ? 'h-453 w-302' : 'h-286 w-453',
        // Tilt, lift and glare are decoration: they collapse under reduced motion.
        '[transform:perspective(900px)_rotateX(var(--hc-rx,0deg))_rotateY(var(--hc-ry,0deg))_scale(var(--hc-s,1))] transition-transform duration-(--duration-medium) ease-standard motion-reduce:transform-none motion-reduce:transition-none',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  );
}

/** Figma "Shine": a soft white glare that follows the pointer. It only lightens, so the card keeps its colours. Decorative. */
HoloCard.Shine = function HoloCardShine() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-1 rounded-[inherit] opacity-[calc(var(--hc-glare,0)*0.5)] mix-blend-soft-light transition-opacity duration-(--duration-medium) motion-reduce:hidden"
      style={{ background: 'radial-gradient(farthest-corner circle at var(--hc-x,50%) var(--hc-y,50%), rgb(255 255 255 / .9), rgb(255 255 255 / 0) 60%)' }}
    />
  );
};

/** Figma "Pattern": the `patternSrc` tile at 6 % opacity. */
HoloCard.Pattern = function HoloCardPattern() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-[.06]"
      style={{ backgroundImage: 'var(--hc-pattern)', backgroundSize: '48px' }}
    />
  );
};

/** Figma "Inset": a 1 px hairline 8 px from the edge. Its radius is the card radius minus 8 px, so both corners share one centre. */
HoloCard.Inset = function HoloCardInset() {
  return <div aria-hidden className="pointer-events-none absolute inset-8 z-1 rounded-[max(0px,calc(var(--shape-holo-card-container)-8px))] border border-(--noda-neutral-700)" />;
};

/** Figma "Shader": a live holographic flow behind the content that bends toward the pointer. Put it first among the children. */
HoloCard.Shader = HoloCardShader;
