import { useEffect, useMemo, useRef } from 'react';
import {
  SHADER_HEADER,
  SHADER_NOISE,
  ShaderBackground,
  hexToRgb,
  type ShaderBackgroundProps,
  type ShaderFrame,
} from '../ShaderBackground/ShaderBackground';

const TRAIL = 10;
const SWIRLS = 4;

const FRAGMENT = `${SHADER_HEADER}${SHADER_NOISE}
uniform vec3 uColors[8];
uniform int uCount;
uniform float uRadial, uAngle, uBands, uSoftness, uFlow, uScale, uSilk;
uniform float uGrain, uGrainSize, uGrainSeed, uContrast, uSaturation, uIntro, uStir;
uniform vec2 uSeed;
uniform vec4 uTrail[${TRAIL}];
uniform vec4 uSwirl[${SWIRLS}];

// Two octaves only: the folds stay broad and silky.
float soft(vec2 p){return noise(p)*.85+noise(p*2.1+7.3)*.15;}

vec3 colorAt(int i){
  vec3 c=uColors[0];
  for(int k=1;k<8;k++){if(k==i)c=uColors[k];}
  return c;
}

void main(){
  float aspect=uResolution.x/uResolution.y;
  vec2 p=(gl_FragCoord.xy/uResolution-.5)*vec2(aspect,1.);
  vec2 p0=p;

  // Pointer: every trail point drags the colours it passes over; the drag fades as the point ages.
  for(int i=0;i<${TRAIL};i++){
    vec4 t=uTrail[i];
    vec2 d=p-t.xy;
    p-=t.zw*exp(-dot(d,d)*22.)*uStir;
  }
  // Click: a local twist that unwinds over time.
  for(int i=0;i<${SWIRLS};i++){
    vec4 s=uSwirl[i];
    vec2 d=p-s.xy;
    p=s.xy+rot(s.z*exp(-dot(d,d)*9.))*d;
  }

  // Slow two-step domain warp: broad, soft folds that drift and breathe.
  float T=uTime*.07;
  vec2 q=p*(.85/uScale)+uSeed;
  vec2 a=vec2(soft(q+vec2(0.,T)),soft(q+vec2(5.2,1.3)-vec2(T*.8,0.)));
  vec2 b=vec2(soft(q*1.25+1.3*a+vec2(1.7,9.2)+T*.5),soft(q*1.25+1.3*a+vec2(8.3,2.8)-T*.4));
  vec2 pw=p+(a*.45+b*.55)*uFlow*.5;

  // Gradient position, 0 = first colour, 1 = last.
  float ang=radians(uAngle);
  vec2 dir=vec2(sin(ang),cos(ang));
  float t=uRadial>.5
    ? 1.-length(pw)/(.5*length(vec2(aspect,1.)))
    : dot(pw*vec2(1./aspect,1.),dir)+.5;
  t=clamp(t,0.,1.);
  // Bands: the colours run back and forth.
  float tb=t*uBands;
  float f2=mod(tb,2.);
  t=tb<=1.?tb:(f2<=1.?f2:2.-f2);

  // Palette lookup; softness widens the blend between neighbours.
  float n=float(uCount-1);
  float x=t*n;
  float fi=min(floor(x),n-1.);
  float fr=x-fi;
  float w=max(uSoftness,.001);
  fr=smoothstep(.5-w*.5,.5+w*.5,fr);
  int i0=int(fi);
  vec3 col=mix(colorAt(i0),colorAt(i0+1),fr);

  // Silk: fine satin streaks along the gradient and a sheen on the folds.
  vec2 perp=vec2(-dir.y,dir.x);
  vec2 sp=vec2(dot(pw,dir)*1.2,dot(pw,perp)*26.)/uScale+uSeed*3.+vec2(T*.5,0.);
  float streak=noise(sp)*.6+noise(sp*vec2(1.,2.3)+3.1)*.4;
  float sheen=b.x*.5+a.y*.5;
  col*=1.+uSilk*(streak*.06+sheen*.3);
  // Satin catches light in the mid tones: a soft, slightly milky lift that leaves the deep base alone.
  float lum=dot(col,vec3(.2126,.7152,.0722));
  col+=uSilk*.3*smoothstep(.02,.35,lum)*(1.-lum*.8)*(.75+.5*sheen);

  // Intro: the colours bloom out from the middle over the base colour.
  float r=length(p0)/(.5*length(vec2(aspect,1.)));
  float reveal=smoothstep(uIntro*1.6,uIntro*1.6-.6,r+sheen*.08);
  col=mix(uColors[0],col,reveal);

  col=(col-.5)*uContrast+.5;
  col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,uSaturation);

  // Film grain plus a whisper of dither so the long blends never band.
  vec2 g=floor(gl_FragCoord.xy/max(uGrainSize*uPixelRatio,1.));
  col+=(nHash(g+uGrainSeed)-.5)*uGrain;
  col+=(nHash(gl_FragCoord.xy+uGrainSeed*.37)-.5)/255.;
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;

/** Ready-made Velour palettes, from the base (page background) to the highlight. */
export const velourPalettes = {
  ember: ['#120f17', '#2a0f0a', '#9a3412', '#f97316', '#fed7aa'],
  dusk: ['#0f0d1a', '#1e1b4b', '#5b3fd1', '#c0487a', '#fbcfe8'],
  lagoon: ['#071318', '#0b1530', '#1d4ed8', '#0e7490', '#a5f3fc'],
  moss: ['#0c110d', '#14281c', '#3f6212', '#a3a635', '#ecfccb'],
  graphite: ['#0a0a0a', '#1c1c1c', '#3d3d3d', '#8a8a8a', '#f2f2f2'],
} as const satisfies Record<string, readonly string[]>;

export type VelourPalette = keyof typeof velourPalettes;

export interface VelourProps extends Omit<ShaderBackgroundProps, 'fragment' | 'onFrame' | 'fallback'> {
  /** Two to eight colours from the base to the highlight, or a palette name. Use the page background as the first colour so the edges blend in. */
  colors?: readonly string[] | VelourPalette;
  /** `linear` runs the colours across the box; `radial` puts the last colour in the middle. */
  type?: 'linear' | 'radial';
  /** Direction of a linear gradient in degrees, as in CSS: 0 runs bottom to top, 90 left to right. */
  angle?: number;
  /** How many times the colours run back and forth, 1–8. Higher values make ribbons or rings. */
  bands?: number;
  /** Blend between neighbouring colours, 0 (crisp, poster-like) – 1 (smooth). */
  softness?: number;
  /** How much the gradient folds, 0 (straight) – 3. Above 1 it turns to marble. */
  flow?: number;
  /** Size of the folds, 0.25–3. */
  scale?: number;
  /** Satin streaks and sheen on the folds, 0–1. */
  silk?: number;
  /** Film grain strength, 0–0.5. */
  grain?: number;
  /** Grain size in CSS pixels, 0.5–4. */
  grainSize?: number;
  /** Grain shifts every frame like film; off keeps it fixed. */
  grainAnimated?: boolean;
  /** Colour contrast, 0.2–2. */
  contrast?: number;
  /** Colour intensity, 0 (grey) – 2. */
  saturation?: number;
  /** Picks a different fold pattern. */
  variation?: number;
  /** The pointer drags the colours like paint; the trail settles after a moment. */
  interactive?: boolean;
  /** How far the pointer drags the colours, 0–2. */
  stir?: number;
  /** A click twists the colours into a swirl that slowly unwinds. */
  swirl?: boolean;
  /** The colours bloom out from the middle when it appears. */
  intro?: boolean;
  /** Light version of the palette: the base turns white and the rest run in reverse, deepest last. */
  light?: boolean;
  /** Where the pointer is tracked: the background itself, or its parent when the background sits under other content (a card face). */
  pointerScope?: 'self' | 'parent';
}

type Point = { x: number; y: number; vx: number; vy: number; k: number };

/**
 * Velour: a soft, slowly folding gradient with satin streaks and optional film grain, painted with a shader.
 * The pointer stirs it, a click twists it. Pauses off screen and holds a still frame under reduced motion.
 */
export function Velour({
  colors = 'ember',
  type = 'linear',
  angle = 55,
  bands = 1,
  softness = 1,
  flow = 0.8,
  scale = 1,
  silk = 0.35,
  grain = 0,
  grainSize = 1.2,
  grainAnimated = true,
  contrast = 1,
  saturation = 0.8,
  variation = 0,
  interactive = true,
  stir = 0.55,
  swirl = true,
  intro = true,
  light = false,
  pointerScope = 'self',
  ...props
}: VelourProps) {
  const list = typeof colors === 'string' ? velourPalettes[colors] : colors;
  const key = list.join();
  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` is the colour list serialised to a string, so a new array with the same colours keeps the palette.
  const palette = useMemo(() => {
    const c = list.slice(0, 8);
    while (c.length < 2) c.push(c[0] ?? '#000000');
    return light ? ['#ffffff', ...c.slice(1).reverse()] : c;
  }, [key, light]);
  const flat = useMemo(() => {
    const out = new Float32Array(24);
    for (const [i, h] of palette.entries()) out.set(hexToRgb(h), i * 3);
    return out;
  }, [palette]);
  const fallback = `linear-gradient(${angle}deg, ${palette.join(', ')})`;

  const motion = useRef({
    trail: Array.from({ length: TRAIL }, (): Point => ({ x: 9, y: 9, vx: 0, vy: 0, k: 0 })),
    head: 0,
    lastMove: 0,
    prev: null as null | { x: number; y: number; t: number },
    swirls: Array.from({ length: SWIRLS }, () => ({ x: 9, y: 9, a: 0 })),
    swirlHead: 0,
    spin: 1,
    introStart: -1,
    buf: new Float32Array(TRAIL * 4),
    swirlBuf: new Float32Array(SWIRLS * 4),
  });

  const box = useRef<HTMLDivElement>(null);
  const kick = useRef<() => void>(() => {});
  const opts = useRef({ interactive, swirl });
  opts.current = { interactive, swirl };

  useEffect(() => {
    const self = box.current;
    const target = pointerScope === 'parent' ? self?.parentElement : self;
    if (!self || !target) return;
    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Pointer position in the shader's space: centred, y up, height = 1.
    const toSpace = (e: PointerEvent) => {
      const r = self.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width - 0.5) * (r.width / r.height),
        y: 0.5 - (e.clientY - r.top) / r.height,
      };
    };
    const move = (e: PointerEvent) => {
      if (!opts.current.interactive || reduced()) return;
      const m = motion.current;
      const now = performance.now();
      const pt = toSpace(e);
      if (m.prev && now - m.prev.t < 120) {
        const dt = Math.max(now - m.prev.t, 8) / 1000;
        const lim = (v: number) => Math.max(-4, Math.min(4, v));
        const vx = lim((pt.x - m.prev.x) / dt);
        const vy = lim((pt.y - m.prev.y) / dt);
        // A new trail point at most every 24 ms; in between the newest one follows the pointer.
        if (now - m.lastMove > 24) {
          m.head = (m.head + 1) % TRAIL;
          m.lastMove = now;
        }
        Object.assign(m.trail[m.head], { x: pt.x, y: pt.y, vx: vx * 0.05, vy: vy * 0.05, k: 1 });
        kick.current();
      }
      m.prev = { ...pt, t: now };
    };
    const down = (e: PointerEvent) => {
      if (!opts.current.swirl || reduced()) return;
      const m = motion.current;
      m.swirlHead = (m.swirlHead + 1) % SWIRLS;
      m.spin = -m.spin;
      m.swirls[m.swirlHead] = { ...toSpace(e), a: 2.6 * m.spin };
      kick.current();
    };
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerdown', down);
    return () => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerdown', down);
    };
  }, [pointerScope]);

  const onFrame = (f: ShaderFrame) => {
    const m = motion.current;
    if (m.introStart < 0) m.introStart = f.elapsed;
    // Ease-out bloom over 1.6 s.
    const ti = intro && !f.still ? Math.min((f.elapsed - m.introStart) / 1.6, 1) : 1;
    const bloom = 1 - (1 - ti) ** 3;
    let active = false;
    const fade = Math.exp(-f.delta * 1.8);
    m.trail.forEach((p, i) => {
      p.k *= fade;
      if (p.k < 0.002) p.k = 0;
      else active = true;
      m.buf.set([p.x, p.y, p.vx * p.k, p.vy * p.k], i * 4);
    });
    const unwind = Math.exp(-f.delta * 0.9);
    m.swirls.forEach((s, i) => {
      s.a *= unwind;
      if (Math.abs(s.a) < 0.002) s.a = 0;
      else active = true;
      m.swirlBuf.set([s.x, s.y, s.a, 0], i * 4);
    });
    f.setArray('uColors', flat, 3);
    f.setInt('uCount', palette.length);
    f.set('uRadial', type === 'radial' ? 1 : 0);
    f.set('uAngle', angle);
    f.set('uBands', Math.max(1, Math.min(8, bands)));
    f.set('uSoftness', softness);
    f.set('uFlow', flow);
    f.set('uScale', Math.max(0.25, scale));
    f.set('uSilk', silk);
    f.set('uGrain', grain);
    f.set('uGrainSize', grainSize);
    f.set('uGrainSeed', grainAnimated && !f.still ? (f.elapsed * 60) % 97 : 0);
    f.set('uContrast', contrast);
    f.set('uSaturation', saturation);
    f.set('uSeed', variation * 17.31, variation * 7.13);
    f.set('uStir', stir);
    f.set('uIntro', bloom);
    f.setArray('uTrail', m.buf, 4);
    f.setArray('uSwirl', m.swirlBuf, 4);
    return active || bloom < 1;
  };

  return (
    <ShaderBackground
      {...props}
      containerRef={box}
      wakeRef={kick}
      fragment={FRAGMENT}
      fallback={fallback}
      onFrame={onFrame}
    />
  );
}
