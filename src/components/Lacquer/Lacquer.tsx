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
uniform vec3 uColor1, uColor2, uBack;
uniform float uFrequency, uIntensity, uComplexity, uSharpness, uSheen, uDepth, uGrain, uGrainSize, uGrainSeed, uOpacity, uTransparent;
uniform vec4 uPointer; // xy position, z strength, w radius
uniform vec2 uVel;
uniform float uLight;

void main(){
  float aspect=uResolution.x/uResolution.y;
  vec2 p=(gl_FragCoord.xy/uResolution-.5)*vec2(aspect,1.);

  // Pointer: drags the liquid along its motion and twists it a little.
  vec2 d=p-uPointer.xy;
  float fall=exp(-dot(d,d)/(uPointer.w*uPointer.w))*uPointer.z;
  p-=uVel*.06*fall;
  p=uPointer.xy+rot(fall*.9)*(p-uPointer.xy);

  // Contours of a slowly warped smooth field: ribbons that close into ovals and eddies.
  float t=uTime*1.6;
  vec2 q=p*(.55+uFrequency*1.1);
  vec2 w1=vec2(noise(q*.8+vec2(0.,t*.35)),noise(q*.8+vec2(4.1,-t*.3)));
  vec2 w2=vec2(noise(q*1.3+w1*uComplexity*1.6+vec2(7.3,t*.25)),noise(q*1.3+w1*uComplexity*1.6+vec2(2.9,-t*.28)));
  float field=noise(q+w2*uComplexity*1.4+vec2(t*.12,0.))+.45*noise(q*1.9-w1*.8-vec2(0.,t*.1));
  float s=sin(field*8.5+t*.4);           // -1..1 across the ribbons
  float c=cos(field*8.5+t*.4);

  // Bands: intensity widens the solid parts, sharpness softens or crisps the dark seams.
  float band=s*.5+.5;
  float edge=.55/max(uIntensity,.3);
  float lum=smoothstep(-.2,-.2+edge*max(uSharpness,.05)*1.6,s);

  // Deep shade of the first colour at the flanks, the first colour across, the second at the crest.
  vec3 col=mix(uColor1*.45,uColor1,smoothstep(.4,.65,band));
  col=mix(col,uColor2,smoothstep(.7,1.,band));
  col*=mix(1.,.55+.45*(c*.5+.5),uDepth*2.);
  col=mix(col,vec3(1.),pow(max(s,0.),12.)*.18);
  col+=uSheen*pow(max(c,0.),16.)*.7*lum;
  // Pointer light on the slopes.
  col+=uLight*fall*max(c,0.)*.6;

  float alpha=lum*uOpacity;
  vec3 back=uBack;
  vec3 outc=mix(back,col,lum);

  vec2 g=floor(gl_FragCoord.xy/max(uGrainSize*uPixelRatio,1.));
  float gn=nHash(g+uGrainSeed)-.5;
  outc+=gn*uGrain*.35;
  outc+=(nHash(gl_FragCoord.xy+uGrainSeed*.37)-.5)/255.;
  gl_FragColor=vec4(clamp(outc,0.,1.),1.);
}`;

export interface LacquerProps extends Omit<ShaderBackgroundProps, 'fragment' | 'onFrame' | 'fallback'> {
  /** Main ribbon colour. */
  color1?: string;
  /** Second colour the ribbons blend into. */
  color2?: string;
  /** Colour behind the ribbons, seen through the seams. */
  backgroundColor?: string;
  /** Scale of the pattern, 0–2. Higher packs in more ribbons. */
  frequency?: number;
  /** Contrast of the bands, 0.5–6. Higher gives broader solid ribbons and crisper seams. */
  intensity?: number;
  /** How much the inner layers twist the flow, 0–1.5. */
  complexity?: number;
  /** Shape of the seams: below 1 thin and crisp, above 1 soft and wide. */
  sharpness?: number;
  /** Glossy highlight along the crests, 0–1. */
  sheen?: number;
  /** Soft tonal shading that gives the ribbons volume, 0–1. */
  depth?: number;
  /** Film grain, 0–1. */
  grain?: number;
  /** Grain size in CSS pixels. */
  grainSize?: number;
  /** Opacity of the ribbons over the background colour, 0–1. */
  opacity?: number;
  /** The pointer drags and twists the ribbons nearby; a press stirs harder. */
  interactive?: boolean;
  /** How hard the pointer stirs, 0–3. */
  stir?: number;
  /** Reach of the pointer as a share of the height. */
  radius?: number;
  /** Glint the pointer casts on the slopes, 0–1. */
  pointerLight?: number;
  /** Track the pointer on the background itself or on its parent (when it sits under other content). */
  pointerScope?: 'self' | 'parent';
}

/**
 * Lacquer: liquid ribbons of two colours that fold into each other over dark seams, with film grain.
 * The pointer drags and twists the flow. Built on ShaderBackground: pauses off screen, still frame under reduced motion.
 */
export function Lacquer({
  color1 = '#3f1fe0',
  color2 = '#8c84ff',
  backgroundColor = '#000000',
  frequency = 0.5,
  intensity = 3,
  complexity = 0.5,
  sharpness = 0.8,
  sheen = 0,
  depth = 0.15,
  grain = 0.15,
  grainSize = 1,
  opacity = 1,
  interactive = true,
  stir = 1,
  radius = 0.3,
  pointerLight = 0,
  pointerScope = 'self',
  speed = 0.2,
  ...props
}: LacquerProps) {
  const box = useRef<HTMLDivElement>(null);
  const wake = useRef<() => void>(() => {});
  const { pointer, step } = useShaderPointer(box, wake, { scope: pointerScope, enabled: interactive });

  const onFrame = (f: ShaderFrame) => {
    const moving = step(f.delta);
    const p = pointer.current;
    f.set('uColor1', ...hexToRgb(color1));
    f.set('uColor2', ...hexToRgb(color2));
    f.set('uBack', ...hexToRgb(backgroundColor));
    f.set('uFrequency', frequency);
    f.set('uIntensity', intensity);
    f.set('uComplexity', complexity);
    f.set('uSharpness', sharpness);
    f.set('uSheen', sheen);
    f.set('uDepth', depth);
    f.set('uGrain', grain);
    f.set('uGrainSize', grainSize);
    f.set('uGrainSeed', f.still ? 0 : Math.floor(f.elapsed * 24) % 97);
    f.set('uOpacity', opacity);
    f.set('uPointer', p.x, p.y, (p.k + p.press * 1.5) * stir, Math.max(radius, 0.02));
    f.set('uVel', p.vx, p.vy);
    f.set('uLight', pointerLight * p.k);
    return moving;
  };

  // The base fills the box with the colours before the first frame and without WebGL.
  const fallback = `radial-gradient(120% 90% at 30% 30%, ${color2} 0%, ${color1} 35%, ${backgroundColor} 75%)`;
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
