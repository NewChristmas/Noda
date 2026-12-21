import { useRef, type PointerEvent } from 'react';
import {
  SHADER_HEADER,
  ShaderBackground,
  hexToRgb,
  type ShaderBackgroundProps,
  type ShaderFrame,
} from '../ShaderBackground/ShaderBackground';

const FRAGMENT = `${SHADER_HEADER}
uniform vec3 uTube, uLight, uBack;
uniform float uDir, uFrom, uProgress, uPower, uThick, uGlow, uSpill, uReach, uIntensity, uFeather, uInset, uLength, uMirror, uLightBg;

float nHash(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}

// One tube on the edge at distance v = 0, running along u. Returns light added to the scene.
vec3 tube(vec2 uv, float W, float H){
  float u=uv.x, v=uv.y;
  float len=uLength*W;
  float c0=(W-len)*.5, c1=c0+len;
  // Lit segment grows from the centre, the start or the end.
  float a, b;
  if(uFrom<.5){ float m=W*.5; a=m-(m-c0)*uProgress; b=m+(c1-m)*uProgress; }
  else if(uFrom<1.5){ a=c0; b=c0+len*uProgress; }
  else { a=c1-len*uProgress; b=c1; }

  float y0=uInset*uPixelRatio;
  // Distance to the tube (a capsule), lit and unlit parts.
  float du=max(max(c0-u,u-c1),0.);
  float dTube=length(vec2(du,v-y0));
  float dl=max(max(a-u,u-b),0.);
  float dLit=length(vec2(dl,v-y0));
  float th=uThick*uPixelRatio;

  vec3 col=vec3(0.);
  // The dark glass of the unlit tube.
  col+=vec3(.16)*smoothstep(th*.6+1.,th*.6-1.,dTube)*(1.-smoothstep(th,th*.5,dLit));
  float lit=uProgress>0.?uPower:0.;
  // Core and halo.
  float core=smoothstep(th*.55+1.,th*.55-.5,dLit);
  float halo=exp(-dLit/(max(uGlow,.01)*14.*uPixelRatio))*.9+exp(-dLit/(max(uGlow,.01)*48.*uPixelRatio))*.35;
  col+=mix(uTube,vec3(1.),.65)*core*lit*1.3;
  col+=uTube*halo*lit*.45;

  // Light poured over the stage: tube colour, then the light colour, then a deep shade of it.
  float dv=max(v-y0,0.);
  float reach=max(uReach,.05)*H;
  float f=exp(-dv/(reach*.62));
  float soft=uFeather*W+dv*.7;
  float side=smoothstep(a-soft,a+soft*.4,u)*smoothstep(b+soft,b-soft*.4,u);
  float k=clamp(dv/reach,0.,1.);
  vec3 ramp=mix(mix(uTube,uLight,.35),uLight,smoothstep(0.,.35,k));
  ramp=mix(ramp,uLight*uLight*.45,smoothstep(.3,1.,k));
  col+=ramp*f*side*lit*uSpill*(v>y0-th?1.:0.)*.8;
  return col;
}

void main(){
  vec2 fc=gl_FragCoord.xy;
  float W=uResolution.x, H=uResolution.y;
  // Map the pixel into the tube's frame: u along the tube, v away from its edge.
  vec2 uv; float LW=W, LH=H;
  if(uDir<.5){ uv=vec2(fc.x,H-fc.y); }
  else if(uDir<1.5){ uv=vec2(fc.x,fc.y); }
  else if(uDir<2.5){ uv=vec2(fc.y,fc.x); LW=H; LH=W; }
  else { uv=vec2(fc.y,W-fc.x); LW=H; LH=W; }
  vec3 light=tube(uv,LW,LH);
  if(uMirror>.5) light+=tube(vec2(uv.x,LH-uv.y),LW,LH);
  light*=uIntensity;

  vec3 col=uLightBg>.5?uBack*(1.-clamp(light,0.,1.)*.5)+light*.35:uBack+light;
  col+=(nHash(fc+fract(uTime)*91.)-.5)/255.;
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;

export type LumenDirection = 'down' | 'up' | 'left' | 'right';

export interface LumenProps extends Omit<ShaderBackgroundProps, 'fragment' | 'onFrame' | 'fallback'> {
  /** Colour of the neon tube and of the light it pours. */
  colors?: [string, string];
  /** Colour of the stage. A light colour turns the light into a pastel tint. */
  backgroundColor?: string;
  /** Which way the light pours. Down puts the tube on the top edge. */
  direction?: LumenDirection;
  /** Where the tube starts to light up before it runs across. */
  expandFrom?: 'center' | 'start' | 'end';
  /** Wait before the tube switches on, in ms. */
  revealDelay?: number;
  /** Time the light takes to run across the tube, in ms. */
  revealDuration?: number;
  /** Width of the tube in px. */
  thickness?: number;
  /** Size and strength of the halo around the tube, 0–3. */
  glow?: number;
  /** Brightness of the light poured over the content, 0–2. */
  spill?: number;
  /** How far that light travels before it fades, 0.2–2. */
  reach?: number;
  /** Overall exposure, 0–2. */
  intensity?: number;
  /** Softness of the reveal edge, as a share of the frame. */
  feather?: number;
  /** Distance of the tube from its edge, in px. */
  inset?: number;
  /** Length of the tube as a share of the frame. */
  length?: number;
  /** Adds a second tube on the opposite edge, pouring the other way. */
  mirrored?: boolean;
  /** Gentle breathing of the lit tube, 0–2. */
  hum?: number;
  /** How hard the tube stutters as it switches on, 0–2. 0 fades it on cleanly. */
  flicker?: number;
  /** Click to switch the light off and ignite it again. */
  interactive?: boolean;
  /** Plays the reveal. Off shows the lit tube at once. */
  intro?: boolean;
}

const DIR: Record<LumenDirection, number> = { down: 0, up: 1, right: 2, left: 3 };
const FROM = { center: 0, start: 1, end: 2 } as const;
const isLight = (hex: string) => {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6;
};

/**
 * Lumen: a neon tube on the edge flickers on, runs across and pours coloured light over the content.
 * Click to ignite it again. Built on ShaderBackground: pauses off screen; under reduced motion the light is simply on.
 */
export function Lumen({
  colors = ['#ff9ffc', '#b163e9'],
  backgroundColor = '#0a0a0a',
  direction = 'down',
  expandFrom = 'center',
  revealDelay = 0,
  revealDuration = 2500,
  thickness = 3,
  glow = 1,
  spill = 1,
  reach = 1,
  intensity = 1,
  feather = 0.15,
  inset = 24,
  length = 0.9,
  mirrored = false,
  hum = 1,
  flicker = 1,
  interactive = true,
  intro = true,
  onPointerDown,
  ...props
}: LumenProps) {
  const run = useRef({ start: -1, wanted: true });
  const wake = useRef<() => void>(() => {});

  const onFrame = (f: ShaderFrame) => {
    const r = run.current;
    if (r.wanted) {
      r.start = f.elapsed + revealDelay / 1000;
      r.wanted = false;
    }
    const since = f.elapsed - r.start;
    const playing = intro && !f.still;
    const x = playing ? Math.min(Math.max(since / (revealDuration / 1000), 0), 1) : 1;
    const progress = 1 - (1 - x) ** 3;
    // Ignition: a short stutter before the light settles.
    let power = playing && since < 0 ? 0 : 1;
    if (playing && since >= 0 && since < 0.7 && flicker > 0) {
      const beat = Math.floor(since * 22);
      const on = Math.sin(beat * 12.9898 + r.start * 78.233) * 43758.5453;
      power = on - Math.floor(on) > 0.35 + 0.15 * flicker ? 1 : 0.08;
    }
    if (!f.still) power *= 1 - hum * 0.05 * (0.5 + 0.5 * Math.sin(f.elapsed * 2.3));
    f.set('uTube', ...hexToRgb(colors[0]));
    f.set('uLight', ...hexToRgb(colors[1]));
    f.set('uBack', ...hexToRgb(backgroundColor));
    f.set('uLightBg', isLight(backgroundColor) ? 1 : 0);
    f.set('uDir', DIR[direction]);
    f.set('uFrom', FROM[expandFrom]);
    f.set('uProgress', playing && since < 0 ? 0 : Math.max(progress, 0.02));
    f.set('uPower', power);
    f.set('uThick', thickness);
    f.set('uGlow', glow);
    f.set('uSpill', spill);
    f.set('uReach', reach);
    f.set('uIntensity', intensity);
    f.set('uFeather', feather);
    f.set('uInset', inset);
    f.set('uLength', length);
    f.set('uMirror', mirrored ? 1 : 0);
    return playing && x < 1;
  };

  const ignite = (e: PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(e);
    // Links and buttons in the content keep their own clicks.
    if (!interactive || (e.target as HTMLElement).closest('a,button,input,select,textarea,[role="button"]')) return;
    run.current.wanted = true;
    wake.current();
  };

  const fallback = `linear-gradient(to bottom, ${colors[1]}55, ${backgroundColor} 70%), ${backgroundColor}`;
  return (
    <ShaderBackground
      {...props}
      wakeRef={wake}
      onPointerDown={ignite}
      fragment={FRAGMENT}
      fallback={fallback}
      onFrame={onFrame}
    />
  );
}
