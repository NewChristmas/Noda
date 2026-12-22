import { useRef } from 'react';
import {
  SHADER_HEADER,
  SHADER_NOISE,
  ShaderBackground,
  hexToRgb,
  type ShaderBackgroundProps,
  type ShaderFrame,
} from '../ShaderBackground/ShaderBackground';
import { useShaderPointer } from '../ShaderBackground/useShaderPointer';

const FRAGMENT = `${SHADER_HEADER}${SHADER_NOISE}
uniform vec3 uStart, uEnd, uBack;
uniform float uCount, uAmp, uFreq, uWidth, uThick, uScale, uSpeedVar, uBright, uGlow, uGrain, uGrainSize, uGrainSeed, uLightBg;
uniform vec4 uPointer; // xy position, z pull, w radius
uniform float uPLight;

void main(){
  float aspect=uResolution.x/uResolution.y;
  vec2 p=(gl_FragCoord.xy/uResolution-.5)*vec2(aspect,1.);
  float t=uTime;

  vec2 d=p-uPointer.xy;
  float fall=exp(-dot(d,d)/(uPointer.w*uPointer.w));

  float ph=p.x*uFreq/max(uWidth,.1)*2.3/max(uScale,.1);
  float A=uAmp*uScale*.36;
  float th=max(uThick,.02)*uScale*.28;
  vec3 acc=vec3(0.);
  for(int i=0;i<64;i++){
    float fi=float(i);
    if(fi>=uCount)break;
    float k=uCount>1.?fi/(uCount-1.):.5;
    // Neighbouring lines run a little faster or slower, so the ribbon twists over time.
    float tt=t*(1.+fi*uSpeedVar*6.);
    float y=A*sin(ph+tt+k*1.15)+A*.18*sin(ph*.5-tt*.7+k*2.)+(k-.5)*.12*uScale;
    // The pointer parts (negative pull) or gathers (positive) the lines near it.
    y+=uPointer.z*fall*(p.y-y)*-.9;
    float dd=p.y-y;
    float line=exp(-dd*dd/(th*th));
    acc+=mix(uStart,uEnd,k)*line;
  }
  acc*=(1.+uPLight*fall)*uBright*2.2/max(uCount,1.)/max(uThick*2.,.15);

  // Overlaps burn toward white with glow; 0 keeps the colours saturated.
  float m=max(acc.r,max(acc.g,acc.b));
  vec3 sat=acc/max(m,1.);
  vec3 burn=1.-exp(-acc*1.2);
  vec3 col=mix(sat*min(m,1.),burn+vec3(max(m-1.,0.)*.25),uGlow);

  // Heavy film grain: a dithered speckle over the ribbon, the way light breaks up on film.
  vec2 g=floor(gl_FragCoord.xy/max(uGrainSize*uPixelRatio,1.));
  float gn=nHash(g+uGrainSeed);
  float cover=clamp(m,0.,1.);
  col*=mix(1.,smoothstep(.0,1.,gn*1.6-.1+cover*.3),uGrain*cover);

  vec3 outc=uLightBg>.5?uBack*(1.-clamp(col,0.,1.)*.85):uBack+col;
  outc+=(nHash(gl_FragCoord.xy+uGrainSeed*.37)-.5)/255.;
  gl_FragColor=vec4(clamp(outc,0.,1.),1.);
}`;

export interface StrandProps extends Omit<ShaderBackgroundProps, 'fragment' | 'onFrame' | 'fallback'> {
  /** Number of lines in the ribbon, up to 64. */
  lines?: number;
  /** How high the waves swing, 0–2. */
  amplitude?: number;
  /** How many folds run along the ribbon. */
  frequency?: number;
  /** Horizontal stretch of the ribbon. */
  stretch?: number;
  /** Width of each line, 0.02–1. Low values show the separate threads. */
  thickness?: number;
  /** Size of the whole ribbon in the box, 0.2–1.5. */
  scale?: number;
  /** Speed difference between neighbouring lines, so the ribbon slowly twists. */
  speedVariation?: number;
  /** Overall brightness. */
  brightness?: number;
  /** How much the brightest overlaps burn toward white, 0–1. */
  glow?: number;
  /** Film grain strength, 0–1. */
  grain?: number;
  /** Grain size in CSS pixels. */
  grainSize?: number;
  /** Grain refreshes per second; 0 keeps it still. */
  grainRate?: number;
  /** Colour of the first line. */
  startColor?: string;
  /** Colour of the last line. */
  endColor?: string;
  /** Background colour. A light colour draws the ribbon as ink instead of light. */
  backgroundColor?: string;
  /** The pointer bends the lines near it. */
  interactive?: boolean;
  /** Negative parts the lines around the pointer, positive gathers them. */
  pull?: number;
  /** Reach of the pointer as a share of the height. */
  radius?: number;
  /** Extra light on the lines under the pointer, 0–1. */
  pointerLight?: number;
  /** Track the pointer on the background itself or on its parent. */
  pointerScope?: 'self' | 'parent';
}

const isLight = (hex: string) => {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6;
};

/**
 * Strand: a ribbon of glowing lines that rolls and slowly twists, broken up by film grain.
 * The pointer parts or gathers the lines. Built on ShaderBackground: pauses off screen, still frame under reduced motion.
 */
export function Strand({
  lines = 25,
  amplitude = 0.85,
  frequency = 4,
  stretch = 3.5,
  thickness = 0.2,
  scale = 0.6,
  speedVariation = 0.006,
  brightness = 1,
  glow = 0.5,
  grain = 0.5,
  grainSize = 1,
  grainRate = 0,
  startColor = '#ff4d3d',
  endColor = '#4a4dff',
  backgroundColor = '#0a0a0a',
  interactive = true,
  pull = -0.6,
  radius = 0.2,
  pointerLight = 0.3,
  pointerScope = 'self',
  speed = 0.4,
  ...props
}: StrandProps) {
  const box = useRef<HTMLDivElement>(null);
  const wake = useRef<() => void>(() => {});
  const { pointer, step } = useShaderPointer(box, wake, { scope: pointerScope, enabled: interactive });

  const onFrame = (f: ShaderFrame) => {
    const moving = step(f.delta);
    const p = pointer.current;
    f.set('uStart', ...hexToRgb(startColor));
    f.set('uEnd', ...hexToRgb(endColor));
    f.set('uBack', ...hexToRgb(backgroundColor));
    f.set('uLightBg', isLight(backgroundColor) ? 1 : 0);
    f.set('uCount', Math.max(1, Math.min(64, Math.round(lines))));
    f.set('uAmp', amplitude);
    f.set('uFreq', frequency);
    f.set('uWidth', stretch);
    f.set('uThick', thickness);
    f.set('uScale', scale);
    f.set('uSpeedVar', speedVariation);
    f.set('uBright', brightness);
    f.set('uGlow', glow);
    f.set('uGrain', grain);
    f.set('uGrainSize', grainSize);
    f.set('uGrainSeed', grainRate > 0 && !f.still ? Math.floor(f.elapsed * grainRate) % 97 : 0);
    f.set('uPointer', p.x, p.y, pull * p.k, Math.max(radius, 0.02));
    f.set('uPLight', pointerLight * p.k);
    return moving || (grainRate > 0 && !f.still);
  };

  const fallback = backgroundColor;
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
