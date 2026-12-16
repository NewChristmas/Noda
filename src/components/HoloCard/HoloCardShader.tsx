import { useEffect, useRef } from 'react';

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

// Domain-warped noise folded into thin iridescent bands. The pointer bends the flow and lifts the light where it is.
const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;uniform float k;uniform vec3 a;uniform vec3 b;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,s=.5;for(int i=0;i<5;i++){v+=s*n(p);p=p*2.03+vec2(1.7,9.2);s*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r;vec2 q=uv*vec2(r.x/r.y,1.)*2.2;
  vec2 d=uv-m;float pull=exp(-dot(d,d)*6.)*k;
  vec2 w=vec2(fbm(q+t*.07),fbm(q+vec2(5.2,1.3)-t*.05));
  float f=fbm(q+2.6*w+pull*1.5);
  float band=.5+.5*cos(6.2831*(f*2.2+uv.y*.6+t*.03)+vec3(0.,2.1,4.2)).x;
  vec3 iri=.5+.5*cos(6.2831*(f*1.6+uv.x*.4+vec3(0.,.33,.67)+t*.02));
  vec3 c=mix(a,b,smoothstep(.3,1.,f)*.85);
  c=mix(c,iri*(.35+.65*b),.14*band*f+.16*pull);
  c+=pull*.06*b;
  float v=smoothstep(1.3,.2,length(uv-.5)*1.4);
  gl_FragColor=vec4(c*(.6+.3*v),1.);
}`;

function rgb(hex: string): [number, number, number] {
  const v = parseInt(hex.replace('#', ''), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

export interface HoloCardShaderProps {
  /** Deep colour of the flow, hex. */
  from?: string;
  /** Light colour of the flow, hex. */
  to?: string;
  /** Flow speed; 0 freezes it. */
  speed?: number;
}

/**
 * Figma "Shader": a live holographic flow painted with WebGL behind the content. It bends toward the pointer,
 * pauses off screen, and holds a still frame under reduced motion. Without WebGL the card keeps its gradient.
 */
export function HoloCardShader({ from = '#141a3a', to = '#3b5bdb', speed = 1 }: HoloCardShaderProps) {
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
    gl.uniform3fv(u('a'), rgb(from));
    gl.uniform3fv(u('b'), rgb(to));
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
  }, [from, to, speed]);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 -z-1 size-full" />;
}
