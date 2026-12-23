import { useEffect, useRef, type HTMLAttributes } from 'react';
import { Button } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';

export type VoiceOrbState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface VoiceOrbProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What the assistant is doing. */
  state?: VoiceOrbState;
  /** Loudness 0–1 of the microphone (listening) or the voice (speaking). Without it the orb makes up a calm level. */
  level?: number;
  /** Edge length in px. */
  size?: number;
  /** Number of dots. */
  dots?: number;
  /** Text under the orb: `true` for the built-in texts, an object to override some of them, `false` to hide it. */
  label?: boolean | Partial<Record<VoiceOrbState, string>>;
  /** Makes the whole orb a button. */
  onPress?: () => void;
  /** Accessible name of the button (with `onPress`). Defaults to the label of the current state. */
  'aria-label'?: string;
}

const TAU = Math.PI * 2;
const GLIDE = 0.32;
// Standard easing (0.2, 0, 0, 1), solved for x.
function standard(x: number) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let t = x;
  for (let i = 0; i < 6; i++) {
    const cx = 3 * 0.2 * t * (1 - t) ** 2 + 3 * 0 * t * t * (1 - t) + t ** 3 - x;
    const d = 3 * 0.2 * (1 - t) ** 2 - 6 * 0.2 * t * (1 - t) + 3 * t * t * (1 - 0) + 3 * t * t;
    t = Math.min(1, Math.max(0, t - cx / (d || 1)));
  }
  return 3 * 0 * t * (1 - t) ** 2 + 3 * 1 * t * t * (1 - t) + t ** 3;
}
const inOutSine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

interface Dot {
  ux: number;
  uy: number;
  uz: number;
  lat: number;
  seed: number;
  moving: boolean;
}

function sphere(n: number): Dot[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - ((i + 0.5) / n) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = i * golden;
    const seed = hash(i + 1);
    return { ux: Math.cos(a) * r, uy: y, uz: Math.sin(a) * r, lat: Math.asin(y), seed, moving: hash(i + 77) < 0.3 };
  });
}

/** Position (x, y in px from the centre, y down), depth 0–1 and accent share 0–1 of a dot in a state. */
function place(
  d: Dot,
  i: number,
  n: number,
  state: VoiceOrbState,
  t: number,
  level: number,
  R: number,
): [number, number, number, number] {
  if (state === 'thinking') {
    // A tilted ring; a light runs round at 2 rad/s.
    const a = (i / n) * TAU + t * 0.25;
    const x = Math.cos(a) * R;
    const z = Math.sin(a);
    const y = z * R * 0.5;
    const light = Math.max(0, Math.cos(a - t * 2)) ** 8;
    return [x, y, 0.35 + 0.65 * light, light];
  }
  // Sphere that turns 0.15 rad/s around a slightly tipped axis and breathes 1 → 1.03 → 1 in 4 s.
  const spin = t * 0.15;
  const c = Math.cos(spin);
  const s = Math.sin(spin);
  let x = d.ux * c + d.uz * s;
  const z0 = -d.ux * s + d.uz * c;
  const tip = 0.35;
  const y = d.uy * Math.cos(tip) - z0 * Math.sin(tip);
  const z = d.uy * Math.sin(tip) + z0 * Math.cos(tip);
  let r = R * (1 + 0.03 * inOutSine(1 - Math.abs(((t / 4) % 1) * 2 - 1)));
  let accent = 0;
  if (state === 'listening' && d.moving) {
    const jump = 0.5 + 0.5 * Math.sin(t * 7 + d.seed * 40);
    r *= 1 + level * 0.25 * inOutSine(jump);
    accent = 1;
  } else if (state === 'speaking') {
    const wave = Math.sin(d.lat * 4 - t * 6);
    r *= 1 + level * 0.12 * wave;
    accent = wave > 0.35 ? 1 : 0;
  }
  x *= r;
  return [x, y * r, (z + 1) / 2, accent];
}

/**
 * Voice Orb: the face of a voice assistant. A sphere of dots that breathes, catches sound, turns into a spinning ring
 * while thinking and ripples when it speaks. Drawn on a 2D canvas; pauses off screen, one still frame per state under
 * reduced motion.
 */
export function VoiceOrb({
  state = 'idle',
  level,
  size = 220,
  dots = 220,
  label = true,
  onPress,
  className = '',
  style,
  'aria-label': ariaLabel,
  ...props
}: VoiceOrbProps) {
  const t = useMessages();
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ state, level, size, dots });
  live.current = { state, level, size, dots };
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const field = sphere(Math.max(8, Math.round(dots)));
    const n = field.length;
    // Where each dot was drawn last, so a state change glides from there.
    const shown = new Float32Array(n * 4);
    const from = new Float32Array(n * 4);
    let shownState: VoiceOrbState | null = null;
    let glideStart = -1;
    let time = 0;
    let last = 0;
    let raf = 0;
    let onScreen = true;
    let lvl = 0;
    let ink = '#000';
    let accentInk = '#000';
    const readColours = () => {
      const cs = getComputedStyle(cv);
      ink = cs.getPropertyValue('--text-color-primary').trim() || '#1e293b';
      accentInk = cs.getPropertyValue('--background-color-accent').trim() || ink;
    };
    readColours();

    const draw = (now: number) => {
      raf = 0;
      const { state: st, level: lv, size: sz } = live.current;
      const still = reduce.matches;
      const delta = last ? Math.min(now - last, 64) / 1000 : 0;
      last = now;
      if (!still) time += delta;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const px = Math.round(sz * ratio);
      if (cv.width !== px || cv.height !== px) {
        cv.width = px;
        cv.height = px;
      }
      // Follow the level softly; without one, a calm made-up level.
      const target = lv ?? 0.45 + 0.25 * Math.sin(time * 2.3) * Math.sin(time * 0.9 + 1);
      lvl += (Math.min(Math.max(target, 0), 1) - lvl) * (still ? 1 : 1 - Math.exp(-delta * 18));

      if (shownState !== st) {
        if (shownState !== null && !still) {
          from.set(shown);
          glideStart = time;
        } else glideStart = -1;
        shownState = st;
      }
      const k = glideStart < 0 ? 1 : standard((time - glideStart) / GLIDE);
      if (k >= 1) glideStart = -1;

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, sz, sz);
      const R = sz * 0.38;
      const c = sz / 2;
      for (let i = 0; i < n; i++) {
        const p = place(field[i], i, n, st, time, lvl, R);
        const o = i * 4;
        for (let j = 0; j < 4; j++) shown[o + j] = glideStart < 0 ? p[j] : from[o + j] + (p[j] - from[o + j]) * k;
        const depth = shown[o + 2];
        // Radius 1–1.6 and opacity by depth: the far side is small and faint.
        ctx.globalAlpha = 0.2 + 0.8 * depth;
        ctx.fillStyle = shown[o + 3] > 0.5 ? accentInk : ink;
        ctx.beginPath();
        ctx.arc(c + shown[o], c + shown[o + 1], 1 + 0.6 * depth, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (onScreen && !document.hidden && (!still || glideStart >= 0)) raf = requestAnimationFrame(draw);
      else last = 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    kick.current = wake;
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) wake();
    });
    io.observe(cv);
    const mo = new MutationObserver(() => {
      readColours();
      wake();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
    document.addEventListener('visibilitychange', wake);
    reduce.addEventListener('change', wake);
    wake();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      mo.disconnect();
      document.removeEventListener('visibilitychange', wake);
      reduce.removeEventListener('change', wake);
      kick.current = () => {};
    };
  }, [dots]);

  // A new state or size needs a frame even when the loop is idle.
  // biome-ignore lint/correctness/useExhaustiveDependencies: these props only ask for a redraw.
  useEffect(() => kick.current(), [state, size, level]);

  const texts: Record<VoiceOrbState, string> = {
    idle: t('voiceOrb.idle'),
    listening: t('voiceOrb.listening'),
    thinking: t('voiceOrb.thinking'),
    speaking: t('voiceOrb.speaking'),
    ...(typeof label === 'object' ? label : {}),
  };
  const text = texts[state];
  const orb = (
    <canvas
      ref={canvas}
      aria-hidden
      className="block aspect-square h-auto max-w-full"
      style={{ width: size }}
    />
  );

  return (
    <div
      {...props}
      data-state={state}
      className={`inline-flex max-w-full flex-col items-center gap-12 ${className}`}
      style={style}
    >
      {onPress ? (
        <Button
          onPress={onPress}
          aria-label={ariaLabel ?? text}
          className="max-w-full cursor-pointer rounded-full outline-none data-focus-visible:focus-ring"
        >
          {orb}
        </Button>
      ) : (
        orb
      )}
      {/* Announced politely when the state changes. */}
      <p
        aria-live="polite"
        className={`max-w-full text-center text-p2 text-secondary ${label === false ? 'sr-only' : ''}`}
      >
        {text}
      </p>
    </div>
  );
}
