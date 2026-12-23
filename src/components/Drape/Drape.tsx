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

const FRAGMENT = `${SHADER_HEADER}${SHADER_NOISE}
uniform vec3 uColors[8];
uniform vec3 uBack;
uniform float uScale, uDistortion, uCurve, uContrast, uRotation, uBrightness, uComplexity, uFrequency;
uniform vec2 uOffset;
uniform vec4 uPointer;

vec3 palette(float x){
  x=clamp(x,0.,1.)*7.;
  float i=floor(x), f=smoothstep(0.,1.,fract(x));
  vec3 a=uColors[0], b=uColors[0];
  for(int k=0;k<8;k++){ if(float(k)==i) a=uColors[k]; if(float(k)==min(i+1.,7.)) b=uColors[k]; }
  return mix(a,b,f);
}

void main(){
  float aspect=uResolution.x/uResolution.y;
  vec2 p=(gl_FragCoord.xy/uResolution-.5)*vec2(aspect,1.);
  // The pointer lifts the cloth a little where it rests.
  vec2 d=p-uPointer.xy;
  p+=d*exp(-dot(d,d)/(uPointer.w*uPointer.w))*uPointer.z*-.35;
  p=rot(radians(uRotation))*p;
  p=p*4.4/max(uScale,.1)+uOffset;

  float t=uTime*.35;
  // Folds: a few passes of a slow sine warp, like cloth settling.
  int n=int(floor(2.+uComplexity*2.));
  for(int i=0;i<6;i++){
    if(i>=n)break;
    float fi=float(i)+1.;
    p.x+=uDistortion*.32/fi*sin(p.y*.9*fi+t*(1.+.2*fi)+uCurve*fi);
    p.y+=uDistortion*.26/fi*cos(p.x*.7*fi-t*(.8+.15*fi)+uCurve*.6*fi);
  }
  // One broad sheet with soft edges and finer folds running along it.
  float arg=p.x*1.5*uFrequency+p.y*1.15+t*.3;
  float sheet=pow(.5+.5*sin(arg),3.5*uContrast);
  float fold=.5+.5*sin(arg*3.1+p.y*.5-t*.5);
  float lum=sheet*(.6+.55*fold);
  vec3 col=palette(.5+.5*sin(p.y*.4+p.x*.2+t*.2))*lum*uBrightness;
  col+=uBack*(1.-clamp(lum,0.,1.));
  col+=(nHash(gl_FragCoord.xy+fract(uTime)*91.)-.5)/255.;
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;

export interface DrapeProps extends Omit<ShaderBackgroundProps, 'fragment' | 'onFrame' | 'fallback'> {
  /** Up to 8 colours for the gradient across the cloth. */
  colors?: string[];
  /** Colour behind the cloth. */
  backgroundColor?: string;
  /** Zoom of the folds; larger shows fewer, wider folds. */
  scale?: number;
  /** Strength of the waves and swirls, 0–3. */
  distortion?: number;
  /** Phase of the folds; turns their direction, 0–6. */
  curve?: number;
  /** Sharpness of the cloth edges, 0.2–3. */
  contrast?: number;
  /** Rotation of the pattern in degrees. */
  rotation?: number;
  /** Horizontal pan of the pattern. */
  offsetX?: number;
  /** Vertical pan of the pattern. */
  offsetY?: number;
  /** Overall brightness. */
  brightness?: number;
  /** How many fold passes, 0.5–2. */
  complexity?: number;
  /** Number of stripes across the cloth, 0.3–3. */
  frequency?: number;
  /** The pointer lifts the cloth where it rests. */
  interactive?: boolean;
  /** Track the pointer on the background itself or on its parent. */
  pointerScope?: 'self' | 'parent';
}

const DEFAULT_COLORS = ['#1b1b8f', '#2236d6', '#2f4dff', '#3d63ff', '#4c7bff', '#3b4ff0', '#4a2fd6', '#2a1a9e'];

/**
 * Drape: wide, soft folds of coloured cloth slowly settling over a dark ground.
 * Built on ShaderBackground: pauses off screen, still frame under reduced motion.
 */
export function Drape({
  colors = DEFAULT_COLORS,
  backgroundColor = '#0a0a0a',
  scale = 2,
  distortion = 1,
  curve = 1,
  contrast = 1,
  rotation = 0,
  offsetX = 0,
  offsetY = 0,
  brightness = 1,
  complexity = 1,
  frequency = 1,
  interactive = true,
  pointerScope = 'self',
  ...props
}: DrapeProps) {
  const box = useRef<HTMLDivElement>(null);
  const wake = useRef<() => void>(() => {});
  const { pointer, step } = useShaderPointer(box, wake, { scope: pointerScope, enabled: interactive });
  const key = colors.join();
  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` is the colour list serialised to a string, so a new array with the same colours keeps the buffer.
  const flat = useMemo(() => {
    const list = colors.length ? colors.slice(0, 8) : DEFAULT_COLORS;
    const out = new Float32Array(24);
    for (let i = 0; i < 8; i++) out.set(hexToRgb(list[Math.min(i, list.length - 1)]), i * 3);
    return out;
  }, [key]);

  // New colours flow into the old ones instead of jumping. The first frame starts on the right ones.
  const shown = useRef<Float32Array | null>(null);
  const onFrame = (f: ShaderFrame) => {
    let moving = step(f.delta);
    if (!shown.current || f.still) shown.current = flat.slice();
    const now = shown.current;
    for (let i = 0; i < now.length; i++) {
      const left = flat[i] - now[i];
      if (Math.abs(left) < 0.002) now[i] = flat[i];
      else {
        now[i] += left * (1 - Math.exp(-f.delta * 7));
        moving = true;
      }
    }
    const p = pointer.current;
    f.setArray('uColors', now, 3);
    f.set('uBack', ...hexToRgb(backgroundColor));
    f.set('uScale', scale);
    f.set('uDistortion', distortion);
    f.set('uCurve', curve);
    f.set('uContrast', contrast);
    f.set('uRotation', rotation);
    f.set('uOffset', offsetX, offsetY);
    f.set('uBrightness', brightness);
    f.set('uComplexity', complexity);
    f.set('uFrequency', frequency);
    f.set('uPointer', p.x, p.y, p.k, 0.35);
    return moving;
  };

  const fallback = `linear-gradient(120deg, ${backgroundColor} 20%, ${colors[2] ?? colors[0]} 55%, ${backgroundColor} 85%)`;
  return (
    <ShaderBackground
      {...props}
      containerRef={box}
      wakeRef={wake}
      fragment={FRAGMENT}
      fallback={fallback}
      onFrame={onFrame}
    />
  );
}
