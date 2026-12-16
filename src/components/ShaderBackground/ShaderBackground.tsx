import { useEffect, useRef, type CSSProperties, type HTMLAttributes, type MutableRefObject, type ReactNode, type Ref } from 'react';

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
  onFrame?: (frame: ShaderFrame) => boolean | void;
  /** Animation speed multiplier; 0 holds the picture still. */
  speed?: number;
  /** Stops the animation on the current frame. */
  paused?: boolean;
  /** Highest device pixel ratio to render at, up to 2. Lower it for large, soft backgrounds. */
  dpr?: number;
  /** CSS `background` shown before the first frame and when WebGL is unavailable. */
  fallback?: string;
  /** Content drawn above the background. */
  children?: ReactNode;
  /** Ref to the container element. */
  containerRef?: Ref<HTMLDivElement>;
  /** Receives a function that asks for a frame; call it from pointer handlers so an idle (paused) background still reacts. */
  wakeRef?: MutableRefObject<() => void>;
}

/**
 * Base of every Noda background: a WebGL canvas behind the content that fills its container.
 * It renders at a capped pixel ratio, pauses while off screen or in a hidden tab, holds a still frame under
 * reduced motion, and falls back to a CSS background without WebGL. Backgrounds supply a fragment shader and set uniforms in `onFrame`.
 */
export function ShaderBackground({ fragment, onFrame, speed = 1, paused = false, dpr = 2, fallback, className = '', style, children, containerRef, wakeRef, ...props }: ShaderBackgroundProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // The loop reads the latest props through this ref, so changing a prop never rebuilds the GL context.
  const live = useRef({ onFrame, speed, paused, dpr });
  live.current = { onFrame, speed, paused, dpr };
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    const cv = canvas.current;
    const gl = cv?.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!cv || !gl) return;
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('[noda] shader:', gl.getShaderInfoLog(s));
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    // One triangle that covers the whole viewport.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const locations = new Map<string, WebGLUniformLocation | null>();
    const loc = (n: string) => {
      if (!locations.has(n)) locations.set(n, gl.getUniformLocation(program, n));
      return locations.get(n)!;
    };
    const set = (n: string, ...v: number[]) => {
      const l = loc(n);
      if (!l) return;
      if (v.length === 1) gl.uniform1f(l, v[0]);
      else if (v.length === 2) gl.uniform2f(l, v[0], v[1]);
      else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2]);
      else gl.uniform4f(l, v[0], v[1], v[2], v[3]);
    };
    const setArray = (n: string, v: Float32Array | number[], size: 1 | 2 | 3 | 4) => {
      const l = loc(n);
      if (!l) return;
      [gl.uniform1fv, gl.uniform2fv, gl.uniform3fv, gl.uniform4fv][size - 1].call(gl, l, v);
    };
    const setInt = (n: string, v: number) => {
      const l = loc(n);
      if (l) gl.uniform1i(l, v);
    };

    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let onScreen = true;
    let time = 0;
    let last = 0;
    const start = performance.now();

    const resize = () => {
      const ratio = Math.min(devicePixelRatio || 1, live.current.dpr, 2);
      const w = Math.max(1, Math.round(cv.clientWidth * ratio));
      const h = Math.max(1, Math.round(cv.clientHeight * ratio));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
        gl.viewport(0, 0, w, h);
      }
      return ratio;
    };

    const draw = (now: number) => {
      raf = 0;
      const { onFrame: frame, speed: s, paused: p } = live.current;
      const still = reduce.matches;
      const delta = last ? Math.min(now - last, 64) / 1000 : 0;
      last = now;
      if (!still && !p) time += delta * s;
      const ratio = resize();
      set('uResolution', cv.width, cv.height);
      set('uTime', time);
      set('uPixelRatio', ratio);
      const more = frame?.({ gl, set, setArray, setInt, time, delta, elapsed: (now - start) / 1000, width: cv.width, height: cv.height, still }) === true;
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!cv.dataset.ready) cv.dataset.ready = '';
      const running = !still && !p && s !== 0;
      if (onScreen && !document.hidden && (running || more)) raf = requestAnimationFrame(draw);
      else last = 0;
    };
    // Asks for one frame: after a prop change, a resize, the pointer or coming back on screen.
    const wake = () => {
      if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(draw);
    };
    kick.current = wake;
    if (wakeRef) wakeRef.current = wake;

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      wake();
    });
    io.observe(cv);
    const ro = new ResizeObserver(wake);
    ro.observe(cv);
    document.addEventListener('visibilitychange', wake);
    reduce.addEventListener('change', wake);
    const lost = (e: Event) => e.preventDefault();
    cv.addEventListener('webglcontextlost', lost);
    wake();
    return () => {
      cancelAnimationFrame(raf);
      kick.current = () => {};
      if (wakeRef) wakeRef.current = () => {};
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', wake);
      reduce.removeEventListener('change', wake);
      cv.removeEventListener('webglcontextlost', lost);
      delete cv.dataset.ready;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [fragment]);

  // Any prop change redraws (needed when the loop is idle: paused, speed 0 or reduced motion).
  useEffect(() => kick.current());

  return (
    <div {...props} ref={containerRef} className={`relative isolate overflow-hidden ${className}`} style={{ background: fallback, ...style } as CSSProperties}>
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 -z-1 block size-full" />
      {children}
    </div>
  );
}

/** Parses `#rgb` / `#rrggbb` into 0–1 channels. */
export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.trim().replace('#', '');
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const v = parseInt(h.slice(0, 6), 16) || 0;
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}
