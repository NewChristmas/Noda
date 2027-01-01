import { useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import type { HTMLAttributes, Ref, RefObject } from 'react';
import { Button } from 'react-aria-components';
import { cx } from '../../utils/cx';
import { paletteOf, toHex, type Palette } from './colors';
import { createEngine, type Engine, type EngineOptions } from './engine';
import { bodyTransform, drawFace, simplify, smallness, type CompanionFace } from './face';
import { stillPose, type CompanionMood } from './moods';
import { highlight, outline, radiiOf, type CompanionShape, type Ratio } from './shapes';
import { lean, tempers, type CompanionTemper } from './temper';

export type { CompanionFace, CompanionMood, CompanionShape, CompanionTemper };
export type CompanionSurface = 'soft' | 'flat';

export interface CompanionActions {
  /** Shows another mood for some seconds (2 by default), then goes back. The temper may answer in its own way. */
  play: (mood: CompanionMood, seconds?: number) => void;
}

export interface CompanionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'color'> {
  /** What it feels or does. Every mood is a short performance that goes on until the next one. */
  mood?: CompanionMood;
  /** Shape of the body. A new shape grows out of the old one. */
  shape?: CompanionShape;
  /** Color of the body as `#rrggbb`. The shadows, the light and the color of the face are mixed from it. */
  color?: string;
  /** Edge length in px. Below 96 the face gets simpler: larger eyes, heavier brows, no shadows. */
  size?: number;
  /** What the face is made of: only eyes, eyes and brows, or also a mouth. */
  face?: CompanionFace;
  /** Soft volume, or one flat color. */
  surface?: CompanionSurface;
  /** Character: how fast and how widely it moves, where it looks and how it answers a touch. */
  temper?: CompanionTemper;
  /** How strongly moods show, 0.4–1.3. */
  intensity?: number;
  /** Thickness of the brows, 0.7–1.8. */
  browWeight?: number;
  /** Stretches the shape sideways, 0.8–1.2. */
  stretchX?: number;
  /** Stretches the shape up and down, 0.8–1.2. */
  stretchY?: number;
  /** Where it looks: after the pointer, around by itself, straight ahead, or at an element. In a field, or in an element with a field inside, it follows the caret. */
  lookAt?: 'pointer' | 'around' | 'ahead' | RefObject<Element | null>;
  /** Reacts to petting and poking with the pointer. */
  isPlayful?: boolean;
  /** Seconds alone in the `calm` mood before it gets tired; after twice as long it falls asleep. Without it, never. */
  sleepAfter?: number;
  /** Makes the whole companion a button. Give it an `aria-label`. */
  onPress?: () => void;
  /** Accessible name. Without it the companion is a decoration, hidden from screen readers. */
  'aria-label'?: string;
  /** Gets `play`, for a short reaction to an event. */
  actionsRef?: Ref<CompanionActions>;
}

// The engine has to take over before the browser paints; on the server there is nothing to take over.
const useBrowserLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;

/** One layer of an inner shadow: the inverted outline, blurred and moved. The engine turns it against the body. */
function Shade({ name, blur, x, y, color, opacity }: ShadeProps) {
  return (
    <>
      <feGaussianBlur in="outside" stdDeviation={blur} />
      <feOffset data-part="shade" data-x={x} data-y={y} dx={x} dy={y} result={`${name}-edge`} />
      <feFlood floodColor={color} floodOpacity={opacity} />
      <feComposite in2={`${name}-edge`} operator="in" result={name} />
    </>
  );
}

interface ShadeProps {
  name: string;
  blur: number;
  x: number;
  y: number;
  color: string;
  opacity: number;
}

function SoftDefs({ id, palette }: { id: string; palette: Palette }) {
  const { deep, deepAlpha, lit, litAlpha, shine, rim } = palette;
  return (
    <>
      <filter
        id={`${id}-volume`}
        filterUnits="userSpaceOnUse"
        x="-210"
        y="-210"
        width="420"
        height="420"
        colorInterpolationFilters="sRGB"
      >
        <feComponentTransfer in="SourceAlpha" result="outside">
          <feFuncA type="table" tableValues="1 0" />
        </feComponentTransfer>
        <Shade name="wide" blur={26} x={-9} y={-34} color={deep} opacity={deepAlpha[0]} />
        <Shade name="thin" blur={9} x={-3} y={-9} color={deep} opacity={deepAlpha[1]} />
        <Shade name="light" blur={17} x={9} y={20} color={lit} opacity={litAlpha} />
        <feMerge result="all">
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="wide" />
          <feMergeNode in="thin" />
          <feMergeNode in="light" />
        </feMerge>
        <feComposite in="all" in2="SourceAlpha" operator="in" />
      </filter>
      <filter id={`${id}-rim`} x="-10%" y="-10%" width="120%" height="125%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation={0.7} />
        <feOffset dy={1.8} result="below" />
        <feFlood floodColor={rim} floodOpacity={0.35} />
        <feComposite in2="below" operator="in" />
        <feMerge>
          <feMergeNode />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <radialGradient id={`${id}-shine`}>
        <stop stopColor="#fff" stopOpacity={shine} />
        <stop offset=".45" stopColor="#fff" stopOpacity={shine * 0.45} />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
    </>
  );
}

/** The drawing before the engine starts: what the server sends and what stays when nothing may move. */
function firstDrawing({ mood, shape, ratio, temper, intensity, face, browScale, small }: EngineOptions) {
  const pose = stillPose(mood, intensity * tempers[temper].reach);
  const p = simplify(mood === 'asleep' ? pose : lean(pose, tempers[temper]), small);
  const radii = radiiOf(shape);
  return {
    ...drawFace(p, { shape, face, browScale }),
    body: bodyTransform(p),
    outline: outline(radii, ratio),
    shine: highlight(radii, ratio),
    blush: Math.min(0.9, p.blush * 0.6),
  };
}

/**
 * Companion: a character made of one simple shape. It blinks, breathes, looks around and shows what is going on with its
 * eyes and brows. The app picks its shape, color and temper.
 */
export function Companion({
  mood = 'calm',
  shape = 'square',
  color = '#7cc8ff',
  size = 160,
  face = 'brows',
  surface = 'soft',
  temper = 'even',
  intensity = 1,
  browWeight = 1,
  stretchX = 1,
  stretchY = 1,
  lookAt = 'pointer',
  isPlayful = true,
  sleepAfter,
  onPress,
  actionsRef,
  className,
  'aria-label': label,
  ...props
}: CompanionProps) {
  const id = useId().replace(/[^\w-]/g, '');
  const svg = useRef<SVGSVGElement>(null);
  const engine = useRef<Engine | null>(null);
  const hex = toHex(color);
  const palette = paletteOf(hex);
  const small = smallness(size);
  const ratio: Ratio = [stretchX, stretchY];
  const options: EngineOptions = {
    mood,
    shape,
    ratio,
    color: hex,
    face,
    temper,
    intensity,
    browScale: browWeight,
    lookAt,
    isPlayful,
    sleepAfter,
    small,
  };
  // React writes the first pose once; from then on the engine moves the parts and React must not put them back.
  const [drawing] = useState(() => firstDrawing(options));

  const latest = useRef(options);
  latest.current = options;
  useBrowserLayoutEffect(() => {
    if (!svg.current) return;
    const created = createEngine(svg.current, latest.current);
    engine.current = created;
    return () => {
      created.destroy();
      engine.current = null;
    };
  }, []);
  useBrowserLayoutEffect(() => {
    engine.current?.update(latest.current);
  }, [
    mood,
    shape,
    stretchX,
    stretchY,
    hex,
    face,
    surface,
    temper,
    intensity,
    browWeight,
    lookAt,
    isPlayful,
    sleepAfter,
    small,
  ]);
  useImperativeHandle(actionsRef, () => ({ play: (next, seconds) => engine.current?.play(next, seconds) }), []);

  const isSoft = surface === 'soft';
  const hasVolume = isSoft && size >= 96;
  const url = (name: string) => `url(#${id}-${name})`;
  let fill = hex;
  if (isSoft && !hasVolume) fill = url('paper');

  const picture = (
    // Poking is a game for the pointer; an action goes to `onPress`, a real button.
    <svg
      ref={svg}
      viewBox="-96 -96 192 192"
      width={size}
      height={size}
      aria-hidden
      onClick={isPlayful && !onPress ? () => engine.current?.poke() : undefined}
      className="block h-auto max-w-full overflow-visible text-primary forced-color-adjust-none select-none"
    >
      <defs>
        <clipPath id={`${id}-clip`}>
          <path data-part="outline" d={drawing.outline} />
        </clipPath>
        {hasVolume && <SoftDefs id={id} palette={palette} />}
        {isSoft && !hasVolume && (
          <linearGradient id={`${id}-paper`} x2="0" y2="1">
            <stop stopColor={palette.top} />
            <stop offset="1" stopColor={palette.bottom} />
          </linearGradient>
        )}
        <radialGradient id={`${id}-blush`}>
          <stop offset=".3" stopColor={palette.blush} />
          <stop offset="1" stopColor={palette.blush} stopOpacity="0" />
        </radialGradient>
      </defs>
      <g data-part="body" transform={drawing.body}>
        {/* Brows that fly off the head: behind it, in the color of the text, so they show on any background. */}
        {face !== 'eyes' && (
          <g
            data-part="face"
            transform={drawing.transform}
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          >
            <path data-part="loose-brow" />
            <path data-part="loose-brow" />
          </g>
        )}
        <path
          data-part="outline"
          d={drawing.outline}
          fill={fill}
          filter={hasVolume ? url('volume') : undefined}
          // A hairline keeps a white companion visible on white. The volume has an edge of its own.
          stroke={hasVolume ? undefined : 'currentColor'}
          strokeOpacity="0.16"
          strokeWidth="1.5"
        />
        {hasVolume && (
          <ellipse
            data-part="shine"
            rx="40"
            ry="26"
            transform={`translate(${drawing.shine[0].toFixed(1)} ${drawing.shine[1].toFixed(1)}) rotate(-28)`}
            fill={url('shine')}
          />
        )}
        <g clipPath={url('clip')}>
          <g data-part="face" transform={drawing.transform}>
            {/* Too small to read as blush, it would only dirty the body. */}
            {!small &&
              [drawing.left, drawing.right].map(({ cheek }, i) => (
                <circle
                  key={i}
                  data-part="cheek"
                  cx={cheek[0].toFixed(1)}
                  cy={cheek[1].toFixed(1)}
                  r="14"
                  fill={url('blush')}
                  opacity={drawing.blush}
                />
              ))}
            <g
              filter={hasVolume ? url('rim') : undefined}
              fill={palette.ink}
              stroke={palette.ink}
              strokeWidth={4 + 5 * small + (small ? 0 : 1)}
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              {[drawing.left, drawing.right].map(({ eye, eyeTransform, brow }, i) => (
                <g key={i}>
                  <path data-part="eye" d={eye} transform={eyeTransform} />
                  {face !== 'eyes' && <path data-part="brow" d={brow} strokeWidth="2" />}
                </g>
              ))}
              {face === 'full' && <path data-part="mouth" d={drawing.mouth} fillOpacity="0" />}
            </g>
          </g>
        </g>
        <g data-part="face" transform={drawing.transform}>
          <g data-part="extras" />
        </g>
      </g>
    </svg>
  );

  return (
    <div
      {...props}
      role={label && !onPress ? 'img' : props.role}
      aria-label={onPress ? undefined : label}
      aria-hidden={label || onPress ? props['aria-hidden'] : true}
      data-mood={mood}
      className={cx('inline-block max-w-full shrink-0 align-middle', className)}
    >
      {onPress ? (
        <Button
          aria-label={label}
          onPress={() => {
            if (isPlayful) engine.current?.poke();
            onPress();
          }}
          className="block max-w-full cursor-pointer rounded-(--radius-24) outline-none data-focus-visible:focus-ring"
        >
          {picture}
        </Button>
      ) : (
        picture
      )}
    </div>
  );
}
