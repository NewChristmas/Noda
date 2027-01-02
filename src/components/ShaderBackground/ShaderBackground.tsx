import {
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type MutableRefObject,
  type ReactNode,
  type Ref,
} from 'react';

/** Header every background fragment starts with: precision, canvas size in device pixels, time in seconds. */
export const SHADER_HEADER = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uResolution;
uniform float uTime;
uniform float uPixelRatio;
`;

/** Shared GLSL helpers: hash, smooth gradient noise, fractal noise, rotation and sRGB ↔ linear. */
export const SHADER_NOISE = `
float nHash(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}
vec2 nGrad(vec2 p){float a=6.2831853*nHash(p);return vec2(cos(a),sin(a));}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  vec2 u=f*f*f*(f*(f*6.-15.)+10.);
  float a=dot(nGrad(i),f),b=dot(nGrad(i+vec2(1,0)),f-vec2(1,0));
  float c=dot(nGrad(i+vec2(0,1)),f-vec2(0,1)),d=dot(nGrad(i+vec2(1,1)),f-vec2(1,1));
  return mix(mix(a,b,u.x),mix(c,d,u.x),u.y)*1.4;
}
float fbm(vec2 p){
  float s=0.,a=.5;
  mat2 m=mat2(.8,-.6,.6,.8);
  for(int i=0;i<4;i++){s+=a*noise(p);p=m*p*2.03+11.7;a*=.5;}
  return s;
}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 toLinear(vec3 c){return pow(c,vec3(2.2));}
vec3 toSrgb(vec3 c){return pow(max(c,0.),vec3(1./2.2));}
`;

const VERTEX = 'attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.,1.);}';

/** What a background sees on every frame. */
export interface ShaderFrame {
  gl: WebGLRenderingContext;
  /** Sets a float / vec uniform by name; locations are cached. */
  set: (name: string, ...values: number[]) => void;
  /** Sets a float array uniform (`size` 1–4 components per item). */
  setArray: (name: string, values: Float32Array | number[], size: 1 | 2 | 3 | 4) => void;
  /** Sets an int uniform. */
  setInt: (name: string, value: number) => void;
  /** Animation time in seconds, already multiplied by `speed`. Frozen under reduced motion. */
  time: number;
  /** Seconds since the last frame (real time, 0 on the first one). */
  delta: number;
  /** Seconds since the canvas started (real time, not scaled). */
  elapsed: number;
  /** Canvas size in device pixels. */
  width: number;
  height: number;
  /** `prefers-reduced-motion: reduce` is on: draw a still frame. */
  still: boolean;
}

export interface ShaderBackgroundProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Fragment shader source. Start it with `SHADER_HEADER` (and `SHADER_NOISE` if you need noise). */
  fragment: string;
  /** Called before every draw to set uniforms. Return `true` to ask for another frame while motion is reduced (for example while a trail settles). */
  // biome-ignore lint/suspicious/noConfusingVoidType: the callback may return nothing.
  onFrame?: (frame: ShaderFrame) => boolean | void;
  /** Animation speed multiplier; 0 holds the picture still. */
  speed?: number;
  /** Stops the animation on the current frame. */
  paused?: boolean;
  /** Highest device pixel ratio to render at, up to 2. Lower it for large, soft backgrounds. */
  dpr?: number;
  /**
   * `auto` (default) starts lighter on weak devices and, if frames come slower than about 45 per second, renders at a lower
   * resolution and then at 30 frames per second. `low` starts there. `high` never steps down.
   */
  quality?: 'auto' | 'high' | 'low';
  /** CSS `background` shown before the first frame and when WebGL is unavailable. */
  fallback?: string;
  /** Content drawn above the background. */
  children?: ReactNode;
  /** Ref to the container element. */
  containerRef?: Ref<HTMLDivElement>;
  /** Receives a function that asks for a frame; call it from pointer handlers so an idle (paused) background still reacts. */
  wakeRef?: MutableRefObject<() => void>;
}

export interface Tune {
  scale: number;
  cap: number;
  ema: number;
  frames: number;
}

/** Hints that the device is weak: at most 2 GB of memory, at most 2 cores, or the user asked to save data. */
function weakDevice() {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
    (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2) ||
    nav.connection?.saveData === true
  );
}

export function startTune(quality: 'auto' | 'high' | 'low'): Tune {
  if (quality === 'low') return { scale: 0.5, cap: 30, ema: 0, frames: 0 };
  return { scale: quality === 'auto' && weakDevice() ? 0.75 : 1, cap: 0, ema: 0, frames: 0 };
}

const SLOW_MS = 22; // below ~45 frames per second
const STEPS = 60;

/** Watches frame intervals while animating; when they stay slow, renders fewer pixels, then fewer frames. Never steps back up. */
export function measure(tune: Tune, ms: number, quality: 'auto' | 'high' | 'low') {
  if (quality === 'high' || tune.cap) return;
  if (ms > 250) return; // a stall (tab switch, debugger), not load
  tune.ema = tune.frames ? tune.ema * 0.9 + ms * 0.1 : ms;
  tune.frames++;
  if (tune.frames < STEPS || tune.ema < SLOW_MS) return;
  if (tune.scale > 0.5) tune.scale = Math.max(0.5, Math.round(tune.scale * 75) / 100);
  else tune.cap = 30;
  tune.frames = 0;
}

/**
 * Base of every Noda background: a WebGL canvas behind the content that fills its container.
 * It renders at a capped pixel ratio, pauses while off screen or in a hidden tab, holds a WebGL context only while near the viewport, holds a still frame under
 * reduced motion, and falls back to a CSS background without WebGL. Backgrounds supply a fragment shader and set uniforms in `onFrame`.
 */
export function ShaderBackground({
  fragment,
  onFrame,
  speed = 1,
  paused = false,
  dpr = 2,
  quality = 'auto',
  fallback,
  className = '',
  style,
  children,
  containerRef,
  wakeRef,
  ...props
}: ShaderBackgroundProps) {
  const host = useRef<HTMLDivElement>(null);
  // The loop reads the latest props through this ref, so changing a prop never rebuilds the GL context.
  const live = useRef({ onFrame, speed, paused, dpr, quality });
  live.current = { onFrame, speed, paused, dpr, quality };
  const kick = useRef<() => void>(() => {});

  // biome-ignore lint/correctness/useExhaustiveDependencies: the WebGL context is rebuilt only when the shader changes; other props are read through refs.
  useEffect(() => {
    const box = host.current;
    if (!box) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    // Browsers keep only ~16 WebGL contexts per page, so a context lives only while the background is near the
    // viewport; it is released shortly after it leaves and created again (on a fresh canvas) when it returns.
    let gl: WebGLRenderingContext | null = null;
    let cv: HTMLCanvasElement | null = null;
    let raf = 0;
    let onScreen = false;
    let time = 0;
    let last = 0;
    let releaseTimer = 0;
    // Load shedding: share of the pixel ratio to render at, and a frame-rate cap (0 = none).
    const tune = startTune(live.current.quality);
    const start = performance.now();
    const locations = new Map<string, WebGLUniformLocation | null>();
    let program: WebGLProgram | null = null;

    const loc = (n: string) => {
      if (!locations.has(n)) locations.set(n, gl!.getUniformLocation(program!, n));
      return locations.get(n)!;
    };
    const set = (n: string, ...v: number[]) => {
      const l = loc(n);
      if (!l) return;
      if (v.length === 1) gl!.uniform1f(l, v[0]);
      else if (v.length === 2) gl!.uniform2f(l, v[0], v[1]);
      else if (v.length === 3) gl!.uniform3f(l, v[0], v[1], v[2]);
      else gl!.uniform4f(l, v[0], v[1], v[2], v[3]);
    };
    const setArray = (n: string, v: Float32Array | number[], size: 1 | 2 | 3 | 4) => {
      const l = loc(n);
      if (!l) return;
      const g = gl!;
      [g.uniform1fv, g.uniform2fv, g.uniform3fv, g.uniform4fv][size - 1].call(g, l, v);
    };
    const setInt = (n: string, v: number) => {
      const l = loc(n);
      if (l) gl!.uniform1i(l, v);
    };

    const release = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      if (!cv) return;
      cv.removeEventListener('webglcontextlost', onLost);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      cv.remove();
      cv = null;
      gl = null;
      program = null;
      locations.clear();
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      release();
    };
    const attach = () => {
      if (gl) return true;
      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      canvas.className = 'pointer-events-none absolute inset-0 block size-full';
      const ctx = canvas.getContext('webgl', {
        antialias: false,
        alpha: false,
        premultipliedAlpha: false,
        powerPreference: 'low-power',
      });
      if (!ctx || ctx.isContextLost()) return false;
      const compile = (type: number, src: string) => {
        const sh = ctx.createShader(type)!;
        ctx.shaderSource(sh, src);
        ctx.compileShader(sh);
        if (!ctx.getShaderParameter(sh, ctx.COMPILE_STATUS) && !ctx.isContextLost())
          console.error('[noda] shader:', ctx.getShaderInfoLog(sh));
        return sh;
      };
      const pr = ctx.createProgram()!;
      ctx.attachShader(pr, compile(ctx.VERTEX_SHADER, VERTEX));
      ctx.attachShader(pr, compile(ctx.FRAGMENT_SHADER, fragment));
      ctx.linkProgram(pr);
      if (!ctx.getProgramParameter(pr, ctx.LINK_STATUS)) {
        ctx.getExtension('WEBGL_lose_context')?.loseContext();
        return false;
      }
      // biome-ignore lint/correctness/useHookAtTopLevel: WebGL's useProgram, not a React hook.
      ctx.useProgram(pr);
      // One triangle that covers the whole viewport.
      ctx.bindBuffer(ctx.ARRAY_BUFFER, ctx.createBuffer());
      ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
      const aPos = ctx.getAttribLocation(pr, 'aPos');
      ctx.enableVertexAttribArray(aPos);
      ctx.vertexAttribPointer(aPos, 2, ctx.FLOAT, false, 0, 0);
      canvas.addEventListener('webglcontextlost', onLost);
      box.appendChild(canvas);
      cv = canvas;
      gl = ctx;
      program = pr;
      return true;
    };

    const resize = () => {
      // A still frame (reduced motion) costs one draw, so it keeps full quality.
      const scale = reduce.matches ? 1 : tune.scale;
      const ratio = Math.max(0.5, Math.min(devicePixelRatio || 1, live.current.dpr, 2) * scale);
      const w = Math.max(1, Math.round(box.clientWidth * ratio));
      const h = Math.max(1, Math.round(box.clientHeight * ratio));
      if (cv!.width !== w || cv!.height !== h) {
        cv!.width = w;
        cv!.height = h;
        gl!.viewport(0, 0, w, h);
      }
      return ratio;
    };

    const draw = (now: number) => {
      raf = 0;
      if (!gl || !cv) return;
      const { onFrame: frame, speed: sp, paused: p, quality: q } = live.current;
      const still = reduce.matches;
      // Under a frame-rate cap, skip display frames until the next one is due.
      if (tune.cap && last && now - last < 1000 / tune.cap - 4) {
        raf = requestAnimationFrame(draw);
        return;
      }
      if (last && !still && !p && sp !== 0) measure(tune, now - last, q);
      const delta = last ? Math.min(now - last, 64) / 1000 : 0;
      last = now;
      if (!still && !p) time += delta * sp;
      const ratio = resize();
      set('uResolution', cv.width, cv.height);
      set('uTime', time);
      set('uPixelRatio', ratio);
      const more =
        frame?.({
          gl,
          set,
          setArray,
          setInt,
          time,
          delta,
          elapsed: (now - start) / 1000,
          width: cv.width,
          height: cv.height,
          still,
        }) === true;
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!cv.dataset.ready) cv.dataset.ready = '';
      cv.dataset.quality = tune.cap ? `${tune.scale}@${tune.cap}` : `${tune.scale}`;
      const running = !still && !p && sp !== 0;
      if (onScreen && !document.hidden && (running || more)) raf = requestAnimationFrame(draw);
      else last = 0;
    };
    // Asks for one frame: after a prop change, a resize, the pointer or coming back on screen.
    const wake = () => {
      if (raf || !onScreen || document.hidden || !attach()) return;
      raf = requestAnimationFrame(draw);
    };
    kick.current = wake;
    if (wakeRef) wakeRef.current = wake;

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        clearTimeout(releaseTimer);
        if (onScreen) wake();
        else releaseTimer = window.setTimeout(release, 1500);
      },
      { rootMargin: '200px' },
    );
    io.observe(box);
    const ro = new ResizeObserver(wake);
    ro.observe(box);
    document.addEventListener('visibilitychange', wake);
    reduce.addEventListener('change', wake);
    return () => {
      clearTimeout(releaseTimer);
      kick.current = () => {};
      if (wakeRef) wakeRef.current = () => {};
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', wake);
      reduce.removeEventListener('change', wake);
      release();
    };
  }, [fragment]);

  // Any prop change redraws (needed when the loop is idle: paused, speed 0 or reduced motion).
  useEffect(() => kick.current());

  return (
    <div
      {...props}
      ref={containerRef}
      className={`relative isolate overflow-hidden ${className}`}
      style={{ background: fallback, ...style } as CSSProperties}
    >
      <div ref={host} aria-hidden className="pointer-events-none absolute inset-0 -z-1 rounded-[inherit]" />
      {children}
    </div>
  );
}

/** Parses `#rgb` / `#rrggbb` into 0–1 channels; an alpha channel is dropped. */
export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.trim().replace('#', '');
  if (h.length === 3 || h.length === 4) h = h.replace(/./g, (c) => c + c);
  const v = parseInt(h.slice(0, 6), 16) || 0;
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}
