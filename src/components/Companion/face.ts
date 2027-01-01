import { clamp, type Pose } from './pose';
import { facePlace, type CompanionShape } from './shapes';

export type Point = [x: number, y: number];
/** Inner end, top of the arch, tail, and the half-thickness at both ends. */
export type Brow = [inner: Point, top: Point, tail: Point, weight: Point];
export type Side = -1 | 1;
export const sides: Side[] = [-1, 1];

export type CompanionFace = 'eyes' | 'brows' | 'full';

const num = (v: number) => v.toFixed(1);
const closed = (points: Point[]) => `M${points.map(([x, y]) => `${num(x)} ${num(y)}`).join('L')}Z`;

/** An eye between its two lids. `blink` 0–1 closes them on top of the mood. */
function eyePath(p: Pose, side: Side, blink: number) {
  const right = side > 0;
  const { eyeWidth: w, eyeHeight: h } = p;
  const r = w / 2;
  let upper = Math.max(0, p.upperLid + (right ? p.rightUpperLid : 0));
  let lower = Math.max(0, p.lowerLid + (right ? p.rightLowerLid : 0));
  // An eye opened against the mood loses the arc of the smile.
  const arc = right && p.rightLowerLid < -0.3 ? 0 : p.lowerLidArc;
  upper += (Math.max(upper, 0.64) - upper) * blink;
  lower += (Math.max(lower, 0.34) - lower) * blink;
  const top: Point[] = [];
  const bottom: Point[] = [];
  for (let i = 0; i <= 16; i++) {
    const x = -r * Math.cos((Math.PI * i) / 16);
    const bulge = Math.sqrt(Math.max(0, 1 - (x / r) ** 2));
    const edge = h >= w ? h / 2 - r + r * bulge : (h / 2) * bulge;
    let t = Math.max(-edge, -h / 2 + upper * h - Math.min(upper, 0.45) * h * 0.3 * bulge + p.lidTilt * side * x);
    let b = Math.min(edge, h / 2 - lower * h - arc * h * bulge * bulge);
    // Lids that meet: the one that is further closed decides the line.
    if (t > b) {
      if (lower + arc > upper) t = b;
      else b = t;
    }
    top.push([x, t]);
    bottom.unshift([x, b]);
  }
  return closed([...top, ...bottom]);
}

/** Where the mood wants a brow, measured from the middle of its eye. */
export function browGoal(p: Pose, side: Side): Brow {
  const right = side > 0;
  const length = p.browLength + (right ? p.rightBrowLength : 0);
  const tilt = (p.browTilt + (right ? p.rightBrowTilt : 0)) * 11;
  const arch = p.browArch + (right ? p.rightBrowArch : 0);
  const x = -side * p.browPinch;
  const y =
    -Math.min(p.eyeHeight, 38) / 2 -
    9.5 -
    Math.max(0, p.eyeHeight - 38) * 0.4 -
    Math.max(0, tilt) * 0.55 +
    p.browY +
    (right ? p.rightBrowY : -p.rightBrowY * 0.25);
  // A longer brow gets thinner, as if it were made of the same amount of stuff.
  const weight = p.browWeight * Math.sqrt(11 / length);
  return [
    [x - side * length, y - tilt],
    [x + side * length * p.browPeak * 0.7, y - arch + tilt * p.browPeak * 0.7],
    [x + side * length, y + tilt],
    [weight * 1.08, weight * 0.72],
  ];
}

/** A brow as a filled shape: a round arch that gets thinner to the tail. */
function browPath([a, m, z, [inner, tail]]: Brow, ox: number, oy: number, squeeze: number, weight: number) {
  const mid: Point = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2];
  const half: Point = [(z[0] - a[0]) / 2, (z[1] - a[1]) / 2];
  const peak = clamp((m[0] - mid[0]) / (half[0] || 1), -0.8, 0.8);
  const rise = ((m[1] - mid[1] - half[1] * peak) * 4) / 3;
  const c1: Point = [mid[0] - half[0] * 0.62, mid[1] - half[1] * 0.62 + rise * (1 - peak * 0.9)];
  const c2: Point = [mid[0] + half[0] * 0.62, mid[1] + half[1] * 0.62 + rise * (1 + peak * 0.9)];
  const top: Point[] = [];
  const bottom: Point[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const u = 1 - t;
    const at = (k: 0 | 1) => u * u * u * a[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * z[k];
    const slope = (k: 0 | 1) => u * u * (c1[k] - a[k]) + 2 * u * t * (c2[k] - c1[k]) + t * t * (z[k] - c2[k]);
    const dx = slope(0);
    const dy = slope(1);
    const length = Math.hypot(dx, dy) || 1;
    // 1 is taken off for the stroke that rounds the ends.
    const h = Math.max(0.2, (inner * u + tail * t) * weight * (1 + 0.25 * Math.sin(Math.PI * t)) - 1);
    top.push([ox + (at(0) - (dy / length) * h) * squeeze, oy + at(1) + (dx / length) * h]);
    bottom.unshift([ox + (at(0) + (dy / length) * h) * squeeze, oy + at(1) - (dx / length) * h]);
  }
  return closed([...top, ...bottom]);
}

export interface FaceSide {
  /** Middle of the eye. */
  at: Point;
  eye: string;
  eyeTransform: string;
  brow: string;
  cheek: Point;
}

export interface Drawing {
  transform: string;
  left: FaceSide;
  right: FaceSide;
  mouth: string;
}

interface FaceOptions {
  shape: CompanionShape;
  face: CompanionFace;
  browScale: number;
  blink?: number;
  /** The eyes arrive before the head: how far they are ahead. */
  lead?: Point;
  /** Brows in motion. Without them they stand where the mood wants them. */
  brows?: Record<Side, Brow>;
}

const HEAD = 92;

export function drawFace(p: Pose, options: FaceOptions): Drawing {
  const { shape, face, browScale, blink = 0, lead = [0, 0], brows } = options;
  const side = (s: Side): FaceSide => {
    const angle = (s * p.eyeGap) / HEAD + p.yaw + p.gazeX * 0.06;
    const x = HEAD * Math.sin(angle) + lead[0];
    const y = p.eyeY + p.pitch * 40 + lead[1];
    // The far side of a turned head is narrower.
    const squeeze = clamp(Math.cos(angle) / Math.cos(p.eyeGap / HEAD), 0.5, 1.08);
    return {
      at: [x, y],
      eye: eyePath(p, s, blink),
      eyeTransform: `translate(${num(x)} ${num(y)}) scale(${squeeze.toFixed(3)} 1)`,
      brow: browPath(brows?.[s] ?? browGoal(p, s), x, y + blink * 1.6, squeeze, browScale),
      cheek: [HEAD * Math.sin(s * 0.47 + p.yaw), y + p.eyeHeight * 0.5 + 3],
    };
  };
  const place = facePlace(shape);
  // Without a mouth the eyes move down to the middle.
  const y = place.y + (face === 'full' ? 0 : 8);
  return {
    transform: `translate(0 ${y}) scale(${place.scale})`,
    left: side(-1),
    right: side(1),
    mouth: mouthPath(p, lead),
  };
}

function mouthPath(p: Pose, lead: Point) {
  const angle = p.yaw + p.gazeX * 0.05;
  const x = HEAD * Math.sin(angle) + p.mouthSkew * 0.8 + lead[0] * 0.4;
  const y = p.eyeY + 30 + p.pitch * 44 + lead[1] * 0.4;
  const half = (p.mouthWidth / 2) * Math.cos(angle);
  const { smile, mouthOpen: open } = p;
  const skew = p.mouthSkew * 0.35;
  const lift = open > 1 ? smile * 0.6 + (smile < 4 ? open * 0.5 : 0) : 0;
  const start = `${num(x - half)} ${num(y - smile / 2 + skew)}`;
  const upper = `M${start}Q${num(x)} ${num(y + smile - lift)} ${num(x + half)} ${num(y - smile / 2 - skew)}`;
  if (!isOpen(p)) return upper;
  const low = num(y + smile * 0.5 + open * 1.3);
  return `${upper}Q${num(x + half * 0.9)} ${low} ${num(x)} ${low}Q${num(x - half * 0.9)} ${low} ${start}Z`;
}

export const isOpen = (p: Pose) => p.mouthOpen > 0.3;

/** Jumps, tilts and squash turn and stretch around the point the body stands on. */
export const bodyTransform = (p: Pose) =>
  `translate(0 ${num(p.y + 70)}) rotate(${p.roll.toFixed(2)}) scale(${(1 - p.stretch * 0.7).toFixed(4)} ${(1 + p.stretch).toFixed(4)}) skewX(${(-p.yaw * 5).toFixed(2)}) translate(0 -70)`;

/** From 96 px down the face gets simpler: 0 as drawn, 1 at 24 px and below. */
export const smallness = (size: number) => clamp((96 - size) / 72, 0, 1);

/** The smaller the companion, the larger its eyes and the heavier its brows. */
export function simplify(p: Pose, k: number): Pose {
  if (!k) return p;
  return {
    ...p,
    eyeWidth: p.eyeWidth * (1 + 0.45 * k),
    eyeHeight: p.eyeHeight * (1 + 0.12 * k),
    eyeGap: p.eyeGap * (1 + 0.16 * k),
    eyeY: p.eyeY + 3 * k,
    browLength: p.browLength * (1 + 0.3 * k),
    browWeight: p.browWeight * (1 + 1.15 * k),
    browY: p.browY - 4 * k,
    rightBrowLength: p.rightBrowLength * (1 - 0.4 * k),
    stretch: clamp(p.stretch, -0.12, 0.12),
    y: clamp(p.y, -8, 8),
  };
}
