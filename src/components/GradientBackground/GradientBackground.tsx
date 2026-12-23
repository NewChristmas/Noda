import { useEffect, useRef } from 'react';
import {
  SHADER_HEADER,
  ShaderBackground,
  type ShaderBackgroundProps,
  type ShaderFrame,
} from '../ShaderBackground/ShaderBackground';

export type GradientBackgroundVariant = 'lagoon' | 'iris' | 'apricot' | 'floor';

/** Blob colours of each palette, as accent tokens: they switch to their dark-theme values on their own. */
export const gradientBackgroundPalettes: Record<GradientBackgroundVariant, [string, string, string]> = {
  lagoon: ['--color-accent-teal-300', '--color-accent-blue-400', '--color-accent-teal-600'],
  iris: ['--color-accent-purple-300', '--color-accent-indigo-400', '--color-accent-magenta-300'],
  apricot: ['--color-accent-orange-300', '--color-accent-yellow-300', '--color-accent-red-300'],
  floor: ['--color-accent-orange-400', '--color-accent-magenta-500', '--color-accent-blue-500'],
};

// Blob layout as shares of the box: centre x, centre y (from the top), half width, half height, blur in CSS px.
const LAYOUT: Record<'cloud' | 'floor', number[][]> = {
  cloud: [
    [0.25, 0.2, 0.35, 0.35, 80],
    [0.8, 0.4, 0.35, 0.35, 80],
    [0.5, 0.9, 0.35, 0.35, 80],
  ],
  floor: [
    [0.2, 1, 0.4, 0.3, 48],
    [0.65, 1, 0.4, 0.3, 48],
    [0.8, 1, 0.4, 0.3, 48],
  ],
};

// One loop: the blob moves (0,0) → (12%, −8%) → (−10%, 6%) → (0,0) and scales 1 → 1.15 → 0.95 → 1, in-out sine per leg.
const ORBIT = [
  [0, 0, 1],
  [0.12, -0.08, 1.15],
  [-0.1, 0.06, 0.95],
  [0, 0, 1],
];
const sine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
function orbit(phase: number) {
  const p = ((phase % 1) + 1) % 1;
  const leg = Math.min(2, Math.floor(p * 3));
  const k = sine(p * 3 - leg);
  const a = ORBIT[leg];
  const b = ORBIT[leg + 1];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

const FRAGMENT = `${SHADER_HEADER}
uniform vec3 uBack;
uniform vec3 uColor[3];
uniform vec4 uBlob[3];   // centre (px, y up), half size (px)
uniform float uBlur[3];  // gaussian sigma in px
uniform float uIntensity, uFade;

// Coverage of an ellipse under a gaussian blur, from an approximate signed distance.
float blob(vec2 p, vec4 b, float sigma){
  vec2 q=p-b.xy;
  vec2 r=max(b.zw,vec2(1.));
  float k0=length(q/r);
  float k1=length(q/(r*r));
  float d=k1>0.?k0*(k0-1.)/k1:-min(r.x,r.y);
  float x=d/max(sigma,1.);
  // 0.5 * erfc(x / sqrt 2), smooth logistic fit.
  return 1./(1.+exp(1.702*x));
}

void main(){
  vec2 p=gl_FragCoord.xy;
  vec3 col=vec3(0.);
  float a=0.;
  for(int i=0;i<3;i++){
    float c=blob(p,uBlob[i],uBlur[i])*uIntensity;
    col=uColor[i]*c+col*(1.-c);
    a=c+a*(1.-c);
  }
  // Fade mask: opaque at the bottom, towards the background at the top.
  float y=1.-gl_FragCoord.y/uResolution.y;
  float m=mix(1.,y,uFade);
  vec3 outc=uBack*(1.-a*m)+col*m;
  outc+=(fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  gl_FragColor=vec4(clamp(outc,0.,1.),1.);
}`;

let probe: CanvasRenderingContext2D | null | undefined;
/** Any CSS colour (or a custom property name like `--color-accent-teal-300`) → linear-free sRGB 0–1. */
function resolve(el: Element, value: string): [number, number, number] {
  const raw = value.startsWith('--') ? getComputedStyle(el).getPropertyValue(value).trim() : value;
  if (probe === undefined) probe = document.createElement('canvas').getContext('2d');
  if (!probe || !raw) return [0.5, 0.5, 0.5];
  probe.fillStyle = '#808080';
  probe.fillStyle = raw;
  const s = String(probe.fillStyle);
  if (s.startsWith('#')) {
    const n = Number.parseInt(s.slice(1, 7), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const m = s.match(/[\d.]+/g)?.map(Number) ?? [128, 128, 128];
  return [m[0] / 255, m[1] / 255, m[2] / 255];
}

export interface GradientBackgroundProps
  extends Omit<ShaderBackgroundProps, 'fragment' | 'onFrame' | 'fallback' | 'speed'> {
  /** Palette. `floor` lays the colour along the bottom edge. */
  variant?: GradientBackgroundVariant;
  /** Seconds per loop; 0 holds a still frame. */
  speed?: number;
  /** Colour strength, 0–1 (opacity of the blobs). */
  intensity?: number;
  /** Fade to the background at the top, 0–1. */
  fade?: number;
  /** Three blob colours instead of the palette: any CSS colours or custom property names. */
  colors?: [string, string, string];
  /** Colour behind the blobs. Defaults to `bg/primary`. */
  backgroundColor?: string;
}

/**
 * Gradient Background: a calm, slowly moving colour backdrop for hero sections and call-to-action blocks.
 * Three blurred blobs orbit on one 20 s loop, each a third behind the previous, and fade into the page at the top.
 * Built on ShaderBackground: pauses off screen, still frame under reduced motion or with `speed` 0.
 */
export function GradientBackground({
  variant = 'lagoon',
  speed = 20,
  intensity = 0.75,
  fade = 1,
  colors,
  backgroundColor = '--background-color-primary',
  dpr = 1,
  ...props
}: GradientBackgroundProps) {
  const box = useRef<HTMLDivElement>(null);
  const wake = useRef<() => void>(() => {});
  const palette = colors ?? gradientBackgroundPalettes[variant];
  const key = `${palette.join('|')}|${backgroundColor}`;
  const cache = useRef<{ key: string; at: number; back: number[]; colors: number[] }>({
    key: '',
    at: 0,
    back: [],
    colors: [],
  });

  // Theme switches change the tokens: read them again and redraw.
  useEffect(() => {
    const again = () => {
      cache.current.key = '';
      wake.current();
    };
    const mo = new MutationObserver(again);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
    if (box.current?.parentElement)
      mo.observe(box.current.parentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    return () => mo.disconnect();
  }, []);

  const onFrame = (f: ShaderFrame) => {
    const el = box.current;
    const c = cache.current;
    if (el && (c.key !== key || f.elapsed - c.at > 1)) {
      c.key = key;
      c.at = f.elapsed;
      c.back = resolve(el, backgroundColor);
      c.colors = palette.flatMap((v) => resolve(el, v));
    }
    const W = f.width;
    const H = f.height;
    const ratio = el?.clientWidth ? W / el.clientWidth : 1;
    const layout = LAYOUT[!colors && variant === 'floor' ? 'floor' : 'cloud'];
    const blobs: number[] = [];
    const blur: number[] = [];
    layout.forEach((b, i) => {
      const [dx, dy, s] = orbit(f.time + i / 3);
      blobs.push((b[0] + dx) * W, (1 - (b[1] + dy)) * H, b[2] * W * s, b[3] * H * s);
      // A layer blur of radius R reads as a gaussian of about R / 2.
      blur.push((b[4] / 2) * ratio);
    });
    f.set('uBack', ...(c.back as [number, number, number]));
    f.setArray('uColor', c.colors, 3);
    f.setArray('uBlob', blobs, 4);
    f.setArray('uBlur', blur, 1);
    f.set('uIntensity', Math.min(Math.max(intensity, 0), 1));
    f.set('uFade', Math.min(Math.max(fade, 0), 1));
  };

  const v = (s: string) => (s.startsWith('--') ? `var(${s})` : s);
  const floor = !colors && variant === 'floor';
  const fallback = floor
    ? `linear-gradient(to bottom, ${v(backgroundColor)} 55%, transparent), linear-gradient(90deg, ${v(palette[0])}, ${v(palette[1])}, ${v(palette[2])})`
    : `radial-gradient(40% 40% at 25% 20%, ${v(palette[0])}, transparent), radial-gradient(40% 40% at 80% 40%, ${v(palette[1])}, transparent), radial-gradient(40% 40% at 50% 90%, ${v(palette[2])}, transparent), ${v(backgroundColor)}`;

  return (
    <ShaderBackground
      {...props}
      dpr={dpr}
      speed={speed > 0 ? 1 / speed : 0}
      containerRef={box}
      wakeRef={wake}
      fragment={FRAGMENT}
      fallback={fallback}
      onFrame={onFrame}
    />
  );
}
