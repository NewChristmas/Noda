/**
 * Everything the face and the body can do, in numbers. A mood is a set of these, so any mood can turn into any other.
 * Lengths are in units of the drawing (the body is about 164 wide), turns of the head in radians, `roll` in degrees.
 * `right…` is added to the right eye or brow only: a face that is not quite even looks alive.
 */
export const rest = {
  eyeWidth: 19,
  eyeHeight: 38,
  eyeGap: 27,
  eyeY: -6,
  /** Lids, 0 open to 1 closed. */
  upperLid: 0,
  lowerLid: 0,
  lidTilt: 0,
  /** How much the lower lid is pushed up in the middle: a smile with the eyes. */
  lowerLidArc: 0,
  rightUpperLid: 0,
  rightLowerLid: 0,
  browY: -1,
  /** Above 0 the inner ends go up (worry), below 0 down (anger). */
  browTilt: 0,
  browArch: 3,
  /** Where the top of the arch is: towards the tail or, below 0, the nose. */
  browPeak: 0.2,
  /** How far both brows move to the nose. */
  browPinch: 0,
  browLength: 11,
  browWeight: 2.5,
  rightBrowY: 0,
  rightBrowTilt: 0,
  rightBrowArch: 0,
  rightBrowLength: 0,
  mouthWidth: 15,
  smile: 3,
  mouthOpen: 0,
  mouthSkew: 0,
  blush: 0,
  yaw: 0,
  pitch: 0,
  roll: 0,
  y: 0,
  /** Above 0 taller and thinner, below 0 squashed. */
  stretch: 0,
  /** Where the eyes look, −1 to 1, and how much the mood holds them there: 1 ignores everything around. */
  gazeX: 0,
  gazeY: 0,
  gazeHold: 0,
  /** Speed of the breath and the time between blinks, 1 is calm. */
  breath: 1,
  blinkGap: 1,
  /** What appears around the body, 0 to 1. */
  glasses: 0,
  sweat: 0,
  tears: 0,
  symbols: 0,
  burst: 0,
  /** 1 lets the brows leave the body. */
  browsFree: 0,
};

export type Pose = typeof rest;
export type PoseKey = keyof Pose;
export const poseKeys = Object.keys(rest) as PoseKey[];

/** A moment of the performance: from this second on the face goes for this pose. */
type Beat = [second: number, pose: Partial<Pose>];

export interface Mood {
  beats: Beat[];
  /** What goes on while the mood lasts: changes the pose at second `t`. */
  live?: (t: number, p: Pose) => void;
  /** The second that stands for the mood in a still picture. Without it, the last beat. */
  still?: number;
}

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/** A smooth bump from 0 to 1 and back between two seconds. */
export const hump = (t: number, from: number, to: number) =>
  t > from && t < to ? Math.sin(((t - from) / (to - from)) * Math.PI) : 0;
