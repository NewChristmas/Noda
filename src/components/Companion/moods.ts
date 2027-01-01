import { joy } from './moods/joy';
import { memes } from './moods/memes';
import { talk } from './moods/talk';
import { trouble } from './moods/trouble';
import { work } from './moods/work';
import { poseKeys, rest, type Mood, type Pose, type PoseKey } from './pose';

// Most performances start with a short wind-up: a crouch before a jump, a sigh before sadness.
const all = { ...talk, ...work, ...joy, ...trouble, ...memes };

export type CompanionMood = keyof typeof all;

export const moods: Record<CompanionMood, Mood> = all;

/** Switches and rhythms: intensity does not touch them. */
const fixed = new Set<PoseKey>([
  'gazeHold',
  'breath',
  'blinkGap',
  'glasses',
  'sweat',
  'tears',
  'symbols',
  'burst',
  'browsFree',
]);

function scale(pose: Pose, intensity: number): Pose {
  if (intensity === 1) return pose;
  for (const key of poseKeys) {
    // A closed eye stays closed.
    if (fixed.has(key) || (key === 'upperLid' && pose.upperLid >= 0.95)) continue;
    pose[key] = rest[key] + (pose[key] - rest[key]) * intensity;
  }
  return pose;
}

/** The pose of a mood at second `t`. `intensity` stretches its distance from the calm face. */
export function poseAt(mood: CompanionMood, t: number, intensity: number): Pose {
  const { beats, live } = moods[mood];
  let beat = beats[0][1];
  for (const [second, pose] of beats) if (t >= second) beat = pose;
  const pose = { ...rest, ...beat };
  live?.(t, pose);
  return scale(pose, intensity);
}

/** One pose that shows the mood without motion. */
export function stillPose(mood: CompanionMood, intensity: number): Pose {
  const { beats, still } = moods[mood];
  const pose =
    still === undefined
      ? scale({ ...rest, ...beats[beats.length - 1][1] }, intensity)
      : { ...poseAt(mood, still, intensity), y: 0, stretch: 0 };
  // Nothing moves the head after the eyes here, so it is turned at once.
  pose.yaw += pose.gazeX * 0.23 * pose.gazeHold;
  pose.pitch += pose.gazeY * 0.24 * pose.gazeHold;
  return pose;
}
