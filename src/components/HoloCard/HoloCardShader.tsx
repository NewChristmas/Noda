import { useEffect, useRef } from 'react';

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

// A soft multi-colour gradient: three colours flow into each other through a slow, low-frequency stir.
// The pointer pushes the flow; `grain` adds film noise, `saturation` pulls the colours toward grey.
const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;uniform float k;
uniform vec3 c1;uniform vec3 c2;uniform vec3 c3;uniform float stir;uniform float sat;uniform float grain;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  vec2 p=(uv-.5)*vec2(r.x/r.y,1.)*2.;
  vec2 d=uv-m;p+=d*exp(-dot(d,d)*5.)*k*-.6;
  for(int i=1;i<4;i++){
    float fi=float(i);
    p+=stir*.6/fi*vec2(sin(p.y*fi*1.3+t*.35+fi*1.7),cos(p.x*fi*1.1-t*.3+fi*2.3));
  }
  float a=.5+.5*sin(p.x*1.2+p.y*.6+t*.12);
  float b=.5+.5*cos(p.y*1.4-p.x*.5-t*.1);
  vec3 c=mix(c1,c2,smoothstep(.05,.95,a));
  c=mix(c,c3,smoothstep(.25,1.,b)*.85);
  float l=dot(c,vec3(.299,.587,.114));
  c=mix(vec3(l),c,sat);
  c+=(h(gl_FragCoord.xy+fract(t))-.5)*grain*.25;
  gl_FragColor=vec4(c,1.);
}`;

function rgb(hex: string): [number, number, number] {
  const v = parseInt(hex.replace('#', ''), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

export interface HoloCardShaderProps {
  /** Three hex colours that flow into each other. Keep them deep enough for white text at 4.5:1. */
  colors?: [string, string, string];
  /** How much the colours swirl, 0–1. */
  stir?: number;
  /** Colour intensity, 0 (grey) – 1 (full). */
  saturation?: number;
  /** Film grain, 0–1. */
  grain?: number;
  /** Flow speed; 0 freezes it. */
  speed?: number;
}

/**
 * Figma "Shader": a live, soft multi-colour gradient painted with WebGL behind the content. It bends toward the pointer,
 * pauses off screen, and holds a still frame under reduced motion. Without WebGL the card keeps its gradient.
 */
export function HoloCardShader({ colors = ['#1b1f4b', '#5b3fd1', '#c0487a'], stir = 0.55, saturation = 0.8, grain = 0, speed = 1 }: HoloCardShaderProps) {
  const key = colors.join();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const gl = cv?.getContext('webgl', { premultipliedAlpha: false, antialias: false });
    if (!cv || !gl) return;
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(pr, n);
    colors.forEach((c, i) => gl.uniform3fv(u(`c${i + 1}`), rgb(c)));
    gl.uniform1f(u('stir'), stir);
    gl.uniform1f(u('sat'), saturation);
    gl.uniform1f(u('grain'), grain);
    cv.dataset.ready = '';

    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const host = cv.parentElement;
    const mouse = { x: 0.5, y: 0.5, k: 0, tx: 0.5, ty: 0.5, tk: 0 };
    const onMove = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      mouse.tx = (e.clientX - b.left) / b.width;
      mouse.ty = 1 - (e.clientY - b.top) / b.height;
      mouse.tk = 1;
    };
    const onLeave = () => { mouse.tk = 0; };
    host?.addEventListener('pointermove', onMove);
    host?.addEventListener('pointerleave', onLeave);

    let raf = 0, visible = true, t = 0, last = performance.now();
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(u('r'), w, h);
    };
    const draw = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000; last = now;
      if (!still.matches) t += dt * speed;
      // Ease the pointer so the flow follows it softly instead of snapping.
      const e = 1 - Math.pow(0.001, dt);
      mouse.x += (mouse.tx - mouse.x) * e; mouse.y += (mouse.ty - mouse.y) * e; mouse.k += (mouse.tk - mouse.k) * e;
      size();
      gl.uniform1f(u('t'), t + 11);
      gl.uniform2f(u('m'), mouse.x, mouse.y);
      gl.uniform1f(u('k'), still.matches ? 0 : mouse.k);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = visible && (!still.matches || Math.abs(mouse.tk - mouse.k) > 0.01) ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(draw); } };
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; wake(); });
    io.observe(cv);
    still.addEventListener('change', wake);
    host?.addEventListener('pointerenter', wake);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      still.removeEventListener('change', wake);
      host?.removeEventListener('pointermove', onMove);
      host?.removeEventListener('pointerleave', onLeave);
      host?.removeEventListener('pointerenter', wake);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [key, stir, saturation, grain, speed]); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 -z-1 size-full" />;
}
