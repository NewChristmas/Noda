import { useMemo, useRef } from 'react';
import {
  SHADER_HEADER,
  SHADER_NOISE,
  ShaderBackground,
  hexToRgb,
  type ShaderBackgroundProps,
  type ShaderFrame,
} from '../ShaderBackground/ShaderBackground';
import { useShaderPointer } from '../ShaderBackground/useShaderPointer';

const MAX = 6;

const FRAGMENT = `${SHADER_HEADER}${SHADER_NOISE}
uniform vec3 uColors[${MAX}];
uniform vec2 uLayer[${MAX}]; // x speed, y intensity
uniform int uCount;
uniform vec3 uBack, uSky1, uSky2;
uniform float uScale, uFade, uBloom, uBrightness, uSaturation, uCurtains, uStars, uGrain, uGrainSeed, uSkyBlend1, uSkyBlend2;
uniform vec2 uMove;
uniform vec4 uPointer; // xy position, z strength, w radius
uniform vec2 uVel;
uniform float uGlow;

void main(){
  vec2 uv=gl_FragCoord.xy/uResolution;
  float aspect=uResolution.x/uResolution.y;
  vec2 p=(uv-.5)*vec2(aspect,1.);

  // Pointer: drags the light along its motion and swells it underneath.
  vec2 d=p-uPointer.xy;
  float fall=exp(-dot(d,d)/(uPointer.w*uPointer.w))*uPointer.z;
  p-=uVel*.08*fall;

  vec3 light=vec3(0.);
  float t=uTime;
  for(int i=0;i<${MAX};i++){
    if(i>=uCount)break;
    float fi=float(i);
    vec2 lay=uLayer[i];
    // Each band is a slow, soft cloud of noise that drifts with the wind.
    vec2 q=vec2(p.x*uScale*.32,p.y*uScale*.26)+vec2(fi*3.7,fi*1.9);
    q+=uMove*t*.05*lay.x;
    q+=.7*vec2(noise(q*.7+vec2(t*.05*lay.x,fi)),noise(q*.7-vec2(fi,t*.04*lay.x)));
    float n=noise(q)*.75+noise(q*2.1+fi)*.25;
    float band=smoothstep(-.04,.46,n);
    // Each layer sits a little higher than the one before it.
    float h=uv.y-(.05+fi*.1);
    float vfade=exp(-max(h,0.)*uFade*4.)*smoothstep(-.6,.05,h);
    light+=uColors[i]*band*vfade*lay.y;
  }
  light*=uBloom*.6*(1.+fall*uGlow*1.5);

  // Curtains: fine vertical rays through the light.
  float rays=noise(vec2(p.x*60.,t*.2))*.5+.5;
  light*=mix(1.,.55+.9*rays,uCurtains);

  // Sky: a glow along the bottom and a band above it.
  vec3 sky=uBack;
  sky=mix(sky,uSky2,smoothstep(uSkyBlend2,0.,uv.y)*.6);
  sky=mix(sky,uSky1,smoothstep(uSkyBlend1,0.,uv.y)*.7);

  // Stars in the dark parts of the sky: soft round points, one at most per cell, at a random spot inside it.
  float cell=26.*uPixelRatio;
  vec2 gc=gl_FragCoord.xy/cell;
  vec2 ci=floor(gc);
  float has=step(.86,nHash(ci));
  vec2 c=vec2(.2)+.6*vec2(nHash(ci+1.7),nHash(ci+4.3));
  float r=(.9+1.3*nHash(ci+8.1))*uPixelRatio/cell;
  float dd=length(gc-ci-c);
  float st=has*(1.-smoothstep(r*.35,r,dd))*(.55+.45*sin(t*2.5+nHash(ci+3.)*40.));
  float dark=1.-clamp(dot(light,vec3(.33))*3.,0.,1.);
  sky+=vec3(st*uStars*dark);

  // Soft roll-off instead of clipping.
  vec3 col=sky+(1.-exp(-light*uBrightness*1.6));
  col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,uSaturation);
  col+=(nHash(gl_FragCoord.xy+uGrainSeed)-.5)*uGrain*.25;
  col+=(nHash(gl_FragCoord.xy*1.3+uGrainSeed)-.5)/255.;
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;

/** One band of light: its colour, drift speed multiplier and strength. */
export interface BorealLayer {
  color: string;
  speed?: number;
  intensity?: number;
}

const DEFAULT_LAYERS: BorealLayer[] = [
  { color: '#5b8de0', speed: 1, intensity: 1 },
  { color: '#3ec99a', speed: 1.3, intensity: 1.1 },
  { color: '#2f9e5a', speed: 0.8, intensity: 0.9 },
  { color: '#7a3fb8', speed: 1.1, intensity: 0.7 },
];

export interface BorealProps extends Omit<ShaderBackgroundProps, 'fragment' | 'onFrame' | 'fallback'> {
  /** Up to 6 bands of light, bottom first. */
  layers?: BorealLayer[];
  /** Size of the clouds: lower is larger and softer. */
  scale?: number;
  /** Horizontal drift direction and strength. */
  movementX?: number;
  /** Vertical drift; negative makes the light rise. */
  movementY?: number;
  /** How quickly the light fades toward the top, 0–2. */
  fade?: number;
  /** Strength of all bands together, 0–4. */
  bloom?: number;
  /** Overall brightness; highlights roll off softly. */
  brightness?: number;
  /** Colour saturation, 0 (grey) – 2. */
  saturation?: number;
  /** Colour of the sky. */
  backgroundColor?: string;
  /** Glow along the bottom of the sky. */
  skyColor?: string;
  /** Band of sky above the glow. */
  skyColor2?: string;
  /** Fine vertical rays through the light, 0–1. */
  curtains?: number;
  /** Twinkling stars in the dark sky, 0–1. */
  stars?: number;
  /** Film grain, 0–1. */
  grain?: number;
  /** The pointer drags the light and swells it underneath. */
  interactive?: boolean;
  /** How much the light swells under the pointer, 0–2. */
  glow?: number;
  /** How far the pointer drags the light, 0–2. */
  warp?: number;
  /** Reach of the pointer as a share of the height. */
  radius?: number;
  /** Track the pointer on the background itself or on its parent. */
  pointerScope?: 'self' | 'parent';
}

/**
 * Boreal: soft, blurred bands of northern light rising over a dark sky. The pointer stirs and lights it.
 * Built on ShaderBackground: pauses off screen, still frame under reduced motion.
 */
export function Boreal({
  layers = DEFAULT_LAYERS,
  scale = 3.5,
  movementX = -2,
  movementY = -3,
  fade = 0.75,
  bloom = 2,
  brightness = 0.8,
  saturation = 1,
  backgroundColor = '#0a0a0a',
  skyColor = '#1b1440',
  skyColor2 = '#0d2230',
  curtains = 0,
  stars = 0,
  grain = 0,
  interactive = true,
  glow = 0.5,
  warp = 0.5,
  radius = 0.3,
  pointerScope = 'self',
  speed = 0.3,
  ...props
}: BorealProps) {
  const box = useRef<HTMLDivElement>(null);
  const wake = useRef<() => void>(() => {});
  const { pointer, step } = useShaderPointer(box, wake, { scope: pointerScope, enabled: interactive });
  const key = JSON.stringify(layers);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` is the layers serialised to a string, so the arrays are rebuilt only when their contents change.
  const packed = useMemo(() => {
    const colors = new Float32Array(MAX * 3);
    const params = new Float32Array(MAX * 2);
    layers.slice(0, MAX).forEach((l, i) => {
      colors.set(hexToRgb(l.color), i * 3);
      params.set([l.speed ?? 1, l.intensity ?? 1], i * 2);
    });
    return { colors, params, count: Math.min(layers.length, MAX) };
  }, [key]);

  const onFrame = (f: ShaderFrame) => {
    const moving = step(f.delta);
    const p = pointer.current;
    f.setArray('uColors', packed.colors, 3);
    f.setArray('uLayer', packed.params, 2);
    f.setInt('uCount', packed.count);
    f.set('uBack', ...hexToRgb(backgroundColor));
    f.set('uSky1', ...hexToRgb(skyColor));
    f.set('uSky2', ...hexToRgb(skyColor2));
    f.set('uSkyBlend1', 0.45);
    f.set('uSkyBlend2', 0.8);
    f.set('uScale', scale);
    f.set('uMove', movementX, movementY);
    f.set('uFade', fade);
    f.set('uBloom', bloom);
    f.set('uBrightness', brightness);
    f.set('uSaturation', saturation);
    f.set('uCurtains', curtains);
    f.set('uStars', stars);
    f.set('uGrain', grain);
    f.set('uGrainSeed', f.still ? 0 : Math.floor(f.elapsed * 24) % 97);
    f.set('uPointer', p.x, p.y, p.k * warp + p.press * 0.5, Math.max(radius, 0.02));
    f.set('uVel', p.vx, p.vy);
    f.set('uGlow', glow * (p.k + p.press));
    // Stars twinkle on their own clock, so keep drawing while they show.
    return moving || (stars > 0 && !f.still);
  };

  const fallback = `linear-gradient(to top, ${skyColor}, ${backgroundColor} 70%)`;
  return (
    <ShaderBackground
      {...props}
      speed={speed}
      containerRef={box}
      wakeRef={wake}
      fragment={FRAGMENT}
      fallback={fallback}
      onFrame={onFrame}
    />
  );
}
